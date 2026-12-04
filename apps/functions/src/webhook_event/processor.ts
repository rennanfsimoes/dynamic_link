import { logger } from 'firebase-functions';
import { defineSecret } from 'firebase-functions/params';
import { onMessagePublished } from 'firebase-functions/v2/pubsub';
import Stripe from 'stripe';
import { GraphQLRepository } from '../graphql';
import { WebhookEvent } from './model';
import { STRIPE_WEBHOOK_TOPIC } from './publish';

type WebhookEventRow = Pick<
  WebhookEvent,
  'id' | 'source' | 'event_type' | 'payload' | 'processed'
>;

export const processWebhookEvent = onMessagePublished(
  {
    topic: STRIPE_WEBHOOK_TOPIC,
    secrets: ['STRIPE_SECRET_KEY', 'HASURA_GRAPHQL_ADMIN_SECRET'],
    memory: '256MiB',
  },
  async (event) => {
    const webhookEvent = event.data.message.json as WebhookEventRow;
    await processStoredWebhookEvent(webhookEvent);
  }
);

export async function processStoredWebhookEvent(webhookEvent: WebhookEventRow) {
  if (!webhookEvent) {
    logger.error('No webhook event data');
    return;
  }

  if (webhookEvent.processed) {
    logger.log('Webhook event already processed', { id: webhookEvent.id });
    return;
  }

  logger.log('Processing webhook event', {
    id: webhookEvent.id,
    source: webhookEvent.source,
    event_type: webhookEvent.event_type,
  });

  const graphQL = new GraphQLRepository();

  if (webhookEvent.source === 'stripe') {
    await processStripeEvent(webhookEvent, graphQL);
  } else {
    logger.warn('Unknown webhook source', { source: webhookEvent.source });
  }

  await graphQL.runQuery({
    query: `
      mutation MarkWebhookEventProcessed($id: Int!) {
        update_webhook_event_by_pk(
          pk_columns: {id: $id}
          _set: {processed: true, processed_at: "now()"}
        ) {
          id
          processed
        }
      }
    `,
    operationName: 'MarkWebhookEventProcessed',
    variables: {
      id: webhookEvent.id,
    },
  });
}

async function processStripeEvent(
  webhookEvent: WebhookEventRow,
  graphQL: GraphQLRepository
) {
  const stripe = new Stripe(defineSecret('STRIPE_SECRET_KEY').value(), {
    apiVersion: '2025-08-27.basil',
  });

  switch (webhookEvent.event_type) {
    case 'checkout.session.completed': {
      const session = webhookEvent.payload as any;
      logger.log('Processing checkout.session.completed', {
        sessionId: session.id,
      });

      const userId = session.metadata?.userId as string | undefined;
      const planId = session.metadata?.planId as string | undefined;
      await linkStripeCustomer(session, userId, graphQL, stripe);

      if (userId && planId && session.subscription) {
        const subscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : session.subscription.id;

        const stripeSubscription = await stripe.subscriptions.retrieve(
          subscriptionId
        );

        await graphQL.runQuery({
          query: `
            mutation UpsertSubscription($object: subscription_insert_input!) {
              insert_subscription_one(
                object: $object
                on_conflict: {
                  constraint: subscription_stripe_subscription_id_key
                  update_columns: [status, current_period_start, current_period_end, raw, updated_at]
                }
              ) {
                id
                status
              }
            }
          `,
          operationName: 'UpsertSubscription',
          variables: {
            object: {
              user_id: userId,
              plan_id: Number(planId),
              stripe_subscription_id: subscriptionId,
              status: stripeSubscription.status,
              current_period_start: periodBounds(stripeSubscription).start,
              current_period_end: periodBounds(stripeSubscription).end,
              canceled_at: stripeSubscription.canceled_at
                ? new Date(stripeSubscription.canceled_at * 1000).toISOString()
                : null,
              cancel_at_period_end: stripeSubscription.cancel_at_period_end,
              quantity: stripeSubscription.items.data[0]?.quantity || 1,
              raw: stripeSubscription,
            },
          },
        });

        logger.log('Subscription created/updated', { userId, planId });
      } else {
        logger.warn('checkout.session.completed without subscription metadata', {
          userId,
          planId,
        });
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = webhookEvent.payload as any;
      logger.log('Processing customer.subscription.updated', {
        subscriptionId: subscription.id,
      });

      await graphQL.runQuery({
        query: `
          mutation UpdateSubscription($stripeSubscriptionId: String!, $object: subscription_set_input!) {
            update_subscription(
              where: {stripe_subscription_id: {_eq: $stripeSubscriptionId}}
              _set: $object
            ) {
              affected_rows
            }
          }
        `,
        operationName: 'UpdateSubscription',
        variables: {
          stripeSubscriptionId: subscription.id,
          object: {
            status: subscription.status,
            current_period_start: periodBounds(subscription).start,
            current_period_end: periodBounds(subscription).end,
            canceled_at: subscription.canceled_at
              ? new Date(subscription.canceled_at * 1000).toISOString()
              : null,
            cancel_at_period_end: subscription.cancel_at_period_end,
            quantity: subscription.items?.data?.[0]?.quantity || 1,
            raw: subscription,
          },
        },
      });
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = webhookEvent.payload as any;
      logger.log('Processing customer.subscription.deleted', {
        subscriptionId: subscription.id,
      });

      await graphQL.runQuery({
        query: `
          mutation CancelSubscription($stripeSubscriptionId: String!) {
            update_subscription(
              where: {stripe_subscription_id: {_eq: $stripeSubscriptionId}}
              _set: {
                status: "canceled"
                canceled_at: "now()"
              }
            ) {
              affected_rows
            }
          }
        `,
        operationName: 'CancelSubscription',
        variables: {
          stripeSubscriptionId: subscription.id,
        },
      });
      break;
    }

    case 'invoice.payment_succeeded': {
      const invoice = webhookEvent.payload as any;
      logger.log('Processing invoice.payment_succeeded', {
        invoiceId: invoice.id,
      });

      if (invoice.subscription) {
        const subscriptionId =
          typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription;

        const stripeSubscription = await stripe.subscriptions.retrieve(
          subscriptionId
        );

        await graphQL.runQuery({
          query: `
            mutation UpdateSubscriptionOnPayment($stripeSubscriptionId: String!, $object: subscription_set_input!) {
              update_subscription(
                where: {stripe_subscription_id: {_eq: $stripeSubscriptionId}}
                _set: $object
              ) {
                affected_rows
              }
            }
          `,
          operationName: 'UpdateSubscriptionOnPayment',
          variables: {
            stripeSubscriptionId: subscriptionId,
            object: {
              status: 'active',
              current_period_start: periodBounds(stripeSubscription).start,
              current_period_end: periodBounds(stripeSubscription).end,
              raw: stripeSubscription,
            },
          },
        });
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = webhookEvent.payload as any;
      logger.log('Processing invoice.payment_failed', { invoiceId: invoice.id });

      if (invoice.subscription) {
        const subscriptionId =
          typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription;

        await graphQL.runQuery({
          query: `
            mutation UpdateSubscriptionOnPaymentFailure($stripeSubscriptionId: String!, $status: String!) {
              update_subscription(
                where: {stripe_subscription_id: {_eq: $stripeSubscriptionId}}
                _set: {status: $status}
              ) {
                affected_rows
              }
            }
          `,
          operationName: 'UpdateSubscriptionOnPaymentFailure',
          variables: {
            stripeSubscriptionId: subscriptionId,
            status: 'past_due',
          },
        });
      }

      const customerId = stripeId(invoice.customer);
      if (!customerId) {
        logger.warn('invoice.payment_failed without customer; skipping payment_error');
        break;
      }

      const customerResult = await graphQL.runQuery<{
        stripe_customer: Array<{ user_id: string }>;
      }>({
        query: `
          query GetCustomerUserId($stripeCustomerId: String!) {
            stripe_customer(where: {stripe_customer_id: {_eq: $stripeCustomerId}}) {
              user_id
            }
          }
        `,
        operationName: 'GetCustomerUserId',
        variables: {
          stripeCustomerId: customerId,
        },
      });

      const userId = customerResult.data?.stripe_customer?.[0]?.user_id;
      if (!userId) {
        logger.warn('invoice.payment_failed customer is not linked to a user', {
          customerId,
        });
        break;
      }

      await graphQL.runQuery({
        query: `
          mutation CreatePaymentError($object: payment_error_insert_input!) {
            insert_payment_error_one(object: $object) {
              id
            }
          }
        `,
        operationName: 'CreatePaymentError',
        variables: {
          object: {
            user_id: userId,
            stripe_session_id: invoice.id,
            error_message:
              invoice.last_payment_error?.message || 'Payment failed',
            error_code: invoice.last_payment_error?.code,
            metadata: invoice,
          },
        },
      });
      logger.log('Payment error created', { userId, invoiceId: invoice.id });
      break;
    }

    default:
      logger.log('Unhandled Stripe event type', {
        event_type: webhookEvent.event_type,
      });
  }
}

function periodBounds(subscription: {
  current_period_start?: number;
  current_period_end?: number;
  items?: { data?: Array<{ current_period_start?: number; current_period_end?: number }> };
}) {
  const item = subscription.items?.data?.[0];
  const start = item?.current_period_start ?? subscription.current_period_start ?? 0;
  const end = item?.current_period_end ?? subscription.current_period_end ?? 0;
  return {
    start: new Date(start * 1000).toISOString(),
    end: new Date(end * 1000).toISOString(),
  };
}

function stripeId(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value && 'id' in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === 'string' ? id : null;
  }
  return null;
}

async function linkStripeCustomer(
  session: any,
  userId: string | undefined,
  graphQL: GraphQLRepository,
  stripe: Stripe
) {
  const customerId = stripeId(session.customer);
  if (!customerId || !userId) {
    logger.warn('checkout.session.completed without customer to link', {
      userId,
      customerId,
    });
    return;
  }

  let email: string | undefined =
    session.customer_details?.email || session.customer_email;
  if (!email) {
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer.deleted) {
      email = customer.email || undefined;
    }
  }
  if (!email) {
    logger.warn('Stripe customer has no email; skipping link', {
      customerId,
      userId,
    });
    return;
  }

  await graphQL.runQuery({
    query: `
      mutation UpsertStripeCustomer($object: stripe_customer_insert_input!) {
        insert_stripe_customer_one(
          object: $object
          on_conflict: {
            constraint: stripe_customer_stripe_customer_id_key
            update_columns: [email, user_id, metadata, updated_at]
          }
        ) {
          id
        }
      }
    `,
    operationName: 'UpsertStripeCustomer',
    variables: {
      object: {
        stripe_customer_id: customerId,
        user_id: userId,
        email,
        metadata: { checkout_session_id: session.id },
      },
    },
  });
  logger.log('Stripe customer linked', { customerId, userId });
}

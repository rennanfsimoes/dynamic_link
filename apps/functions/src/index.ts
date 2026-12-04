import { logger } from 'firebase-functions';
import { defineSecret } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';
import Stripe from 'stripe';
import { getFirebase } from './firebase';
import { HasuraCustomClaim, systemRoles } from './models';
import { PlanRepo } from './plan';
import { StripeRepository } from './stripe';
import { SubscriptionRepo } from './subscription';
import {
  ApiError,
  createActionFunction,
  createAuthenticatedFunction,
} from './templates';
import { GraphQLRepository } from './graphql';
import { UserPlanStripeSessionRepo } from './user_plan_stripe_session';
import { publishWebhookEvent } from './webhook_event/publish';
import { processStoredWebhookEvent } from './webhook_event/processor';
import { WebhookEventRepo } from './webhook_event/repository';

export { createDynamicLink } from './dynamic_link/create';
export {
  assertPortalDomainAvailable,
  checkPortalDomain,
  configurePortalDomain,
} from './portal_domain';
export { retrieveLinkPayload } from './dynamic_link/recorder';
export { processWebhookEvent } from './webhook_event/processor';

export const getRoles = createActionFunction<{
  arg: { userId: string | null };
}>(async (arg) => {
  const userId = arg.session_variables['x-hasura-user-id'];
  const role = arg.session_variables['x-hasura-role'];
  const requestedUserId = arg.input.arg.userId;

  if (!systemRoles.some((r) => r === role)) {
    logger.error('User has no valid role.', { userId, role });
    throw new ApiError(401, '');
  }
  if (
    requestedUserId &&
    userId !== requestedUserId &&
    role !== 'system-admin'
  ) {
    logger.error(
      'User requested roles of other user, but have no permission.',
      {
        userId,
        role,
        requestedUserId,
      }
    );
    throw new ApiError(401, '');
  }
  if (role === 'public') {
    logger.log('getRoles return public roles');
    return {
      all_roles: ['public'],
      role: 'public',
    };
  }

  const firebase = getFirebase();
  const user = await firebase.auth().getUser(requestedUserId ?? userId);

  logger.log('getRoles return requestedUserId roles', { user });
  return (
    user.customClaims?.['hasura'] ??
    ({
      all_roles: ['user'],
      role: 'user',
    } as HasuraCustomClaim)
  );
});

export const afterSignupDashboard = createAuthenticatedFunction(
  async (body, user, claims) => {
    const firebase = getFirebase();
    if (claims?.['hasura']?.['role']) {
      logger.log('afterSignupDashboard user has a role already');
      return { success: false };
    }
    await firebase.auth().setCustomUserClaims(user.uid, {
      ...claims,
      hasura: {
        role: 'user',
        all_roles: ['user'],
      },
    });
    return { success: true };
  }
);

export const generateSessionUrl = createActionFunction<{
  arg: { planId: number };
}>(
  async (arg) => {
    const { planId } = arg.input.arg;
    const user = arg.userToken;
    const plansRepo = new PlanRepo();
    const plans = await plansRepo.loadAll();
    logger.log('generateSessionUrl', { planId, plans, user });
    const plan = plans.find((p) => `${p.id}` === `${planId}`);
    if (!user) {
      throw new ApiError(404, 'Usuário não encontrado.');
    }
    if (!plan) {
      throw new ApiError(404, 'Plano não encontrado.');
    }
    const subscriptionRepo = new SubscriptionRepo();
    const existingSubscription = await subscriptionRepo.loadActiveByUserId(
      user.uid
    );
    if (existingSubscription) {
      throw new ApiError(400, 'Usuário já possui uma assinatura ativa.');
    }
    const graphQL = new GraphQLRepository();
    const customerResult = await graphQL.runQuery<{
      stripe_customer: Array<{ stripe_customer_id: string }>;
    }>({
      query: `
        query ExistingStripeCustomer($userId: String!) {
          stripe_customer(
            where: { user_id: { _eq: $userId }, deleted_at: { _is_null: true } }
            order_by: { created_at: desc }
            limit: 1
          ) {
            stripe_customer_id
          }
        }
      `,
      operationName: 'ExistingStripeCustomer',
      variables: { userId: user.uid },
    });
    const customerId =
      customerResult.data?.stripe_customer?.[0]?.stripe_customer_id;
    const stripe = new StripeRepository();
    const session = await stripe.createSubscriptionSession(
      user.email!,
      user.uid,
      `${planId}`,
      plan.stripe_price_id,
      customerId
    );
    const userPlanStripeRepo = new UserPlanStripeSessionRepo();
    await userPlanStripeRepo.create({
      plan_id: plan.id,
      stripe_session_id: session.id,
      user_id: user.uid,
    });

    return session.url;
  },
  { secrets: ['STRIPE_SECRET_KEY'], memory: '256MiB' }
);

export const createBillingPortalSession = createActionFunction<{
  arg: { flow: string };
}>(
  async (arg) => {
    const user = arg.userToken;
    const flow = arg.input.arg.flow;
    if (!user) {
      throw new ApiError(404, 'Usuário não encontrado.');
    }
    if (flow !== 'invoices' && flow !== 'payment_method') {
      throw new ApiError(400, 'Fluxo de billing inválido.');
    }
    const graphQL = new GraphQLRepository();
    const customerResult = await graphQL.runQuery<{
      stripe_customer: Array<{ stripe_customer_id: string }>;
    }>({
      query: `
        query BillingStripeCustomer($userId: String!) {
          stripe_customer(
            where: { user_id: { _eq: $userId }, deleted_at: { _is_null: true } }
            order_by: { created_at: desc }
            limit: 1
          ) {
            stripe_customer_id
          }
        }
      `,
      operationName: 'BillingStripeCustomer',
      variables: { userId: user.uid },
    });
    const customerId =
      customerResult.data?.stripe_customer?.[0]?.stripe_customer_id;
    if (!customerId) {
      throw new ApiError(400, 'Cliente Stripe ainda não vinculado.');
    }
    const stripe = new StripeRepository();
    const session = await stripe.createBillingPortalSession(customerId, flow);
    return session.url;
  },
  { secrets: ['STRIPE_SECRET_KEY'], memory: '256MiB' }
);

export const stripeWebhook = onRequest(
  {
    secrets: [
      'STRIPE_SECRET_KEY',
      'STRIPE_WEBHOOK_SECRET',
      'HASURA_GRAPHQL_ADMIN_SECRET',
    ],
    memory: '256MiB',
  },
  async (req, res) => {
    const stripe = new Stripe(defineSecret('STRIPE_SECRET_KEY').value(), {
      apiVersion: '2025-08-27.basil',
    });
    const sig = req.headers['stripe-signature'] as string;

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        sig,
        defineSecret('STRIPE_WEBHOOK_SECRET').value()
      );
    } catch (err) {
      logger.error('stripeWebhook error', { err });
      res.status(400).send(`Webhook error.`);
      return;
    }

    // Store webhook event in database before processing
    const webhookEventRepo = new WebhookEventRepo();
    let stored;
    try {
      stored = await webhookEventRepo.create({
        source: 'stripe',
        event_type: event.type,
        payload: event.data.object as unknown as Record<string, unknown>,
      });
      logger.log('Webhook event stored in database', { eventType: event.type });
    } catch (err) {
      logger.error('Failed to store webhook event', {
        err,
        eventType: event.type,
      });
      res.status(500).send('Failed to store webhook event.');
      return;
    }

    try {
      if (process.env.WEBHOOK_PROCESS_INLINE === 'true') {
        await processStoredWebhookEvent(stored);
      } else {
        await publishWebhookEvent(stored);
      }
    } catch (err) {
      logger.error('Failed to enqueue webhook event', {
        err,
        eventType: event.type,
        id: stored.id,
      });
      res.status(500).send('Failed to enqueue webhook event.');
      return;
    }

    res.json({ received: true });
  }
);

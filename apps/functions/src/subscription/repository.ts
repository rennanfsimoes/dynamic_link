import { GraphQLRepository } from '../graphql';
import { CreateSubscription, Subscription, UpdateSubscription } from './model';

export class SubscriptionRepo {
  constructor(
    private readonly _graphQL: GraphQLRepository = new GraphQLRepository()
  ) {}

  create(object: CreateSubscription): Promise<Subscription> {
    return this._graphQL
      .runQuery<{
        insert_subscription_one: Subscription;
      }>({
        query: `
          mutation InsertSubscription($object: subscription_insert_input!) {
            insert_subscription_one(object: $object) {
              id
              created_at
              updated_at
              user_id
              stripe_subscription_id
              plan_id
              status
              current_period_start
              current_period_end
              canceled_at
              cancel_at_period_end
              quantity
              raw
              deleted_at
            }
          }
        `,
        operationName: 'InsertSubscription',
        variables: {
          object,
        },
      })
      .then(({ data }) => data.insert_subscription_one);
  }

  loadByUserId(userId: string): Promise<Subscription | null> {
    return this._graphQL
      .runQuery<{
        subscription: Subscription[];
      }>({
        query: `
          query LoadSubscriptionByUserId($userId: String!) {
            subscription(
              where: {user_id: {_eq: $userId}, deleted_at: {_is_null: true}}
              order_by: {created_at: desc}
              limit: 1
            ) {
              id
              created_at
              updated_at
              user_id
              stripe_subscription_id
              plan_id
              status
              current_period_start
              current_period_end
              canceled_at
              cancel_at_period_end
              quantity
              raw
              deleted_at
            }
          }
        `,
        operationName: 'LoadSubscriptionByUserId',
        variables: {
          userId,
        },
      })
      .then(({ data }) => data.subscription[0] ?? null);
  }

  loadActiveByUserId(userId: string): Promise<Subscription | null> {
    return this._graphQL
      .runQuery<{
        subscription: Subscription[];
      }>({
        query: `
          query LoadActiveSubscriptionByUserId($userId: String!) {
            subscription(
              where: {
                user_id: {_eq: $userId}
                status: {_in: ["active", "trialing"]}
                current_period_end: {_gte: "now()"}
                deleted_at: {_is_null: true}
              }
              order_by: {created_at: desc}
              limit: 1
            ) {
              id
              created_at
              updated_at
              user_id
              stripe_subscription_id
              plan_id
              status
              current_period_start
              current_period_end
              canceled_at
              cancel_at_period_end
              quantity
              raw
              deleted_at
            }
          }
        `,
        operationName: 'LoadActiveSubscriptionByUserId',
        variables: {
          userId,
        },
      })
      .then(({ data }) => data.subscription[0] ?? null);
  }

  update(
    stripeSubscriptionId: string,
    updates: UpdateSubscription
  ): Promise<Subscription | null> {
    return this._graphQL
      .runQuery<{
        update_subscription_one: Subscription;
      }>({
        query: `
          mutation UpdateSubscription($stripeSubscriptionId: String!, $updates: subscription_set_input!) {
            update_subscription_one(
              where: {stripe_subscription_id: {_eq: $stripeSubscriptionId}}
              _set: $updates
            ) {
              id
              created_at
              updated_at
              user_id
              stripe_subscription_id
              plan_id
              status
              current_period_start
              current_period_end
              canceled_at
              cancel_at_period_end
              quantity
              raw
              deleted_at
            }
          }
        `,
        operationName: 'UpdateSubscription',
        variables: {
          stripeSubscriptionId,
          updates,
        },
      })
      .then(({ data }) => data.update_subscription_one ?? null);
  }

  delete(stripeSubscriptionId: string): Promise<Subscription | null> {
    return this._graphQL
      .runQuery<{
        update_subscription_one: Subscription;
      }>({
        query: `
          mutation DeleteSubscription($stripeSubscriptionId: String!) {
            update_subscription_one(
              where: {stripe_subscription_id: {_eq: $stripeSubscriptionId}}
              _set: {deleted_at: "now()", status: "canceled"}
            ) {
              id
              created_at
              updated_at
              user_id
              stripe_subscription_id
              plan_id
              status
              current_period_start
              current_period_end
              canceled_at
              cancel_at_period_end
              quantity
              raw
              deleted_at
            }
          }
        `,
        operationName: 'DeleteSubscription',
        variables: {
          stripeSubscriptionId,
        },
      })
      .then(({ data }) => data.update_subscription_one ?? null);
  }
}


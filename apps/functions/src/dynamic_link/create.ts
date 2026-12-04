import { logger } from 'firebase-functions';
import { GraphQLRepository } from '../graphql';
import { ApiError, createActionFunction } from '../templates';

type DynamicLink = {
  id: number;
  created_at: string;
  updated_at: string;
  app_id: number;
  name: string;
  slug: string;
  target_url: string;
  platform_overrides: Record<string, any> | null;
  expiration: string | null;
  usage_limit: number | null;
};

type CreateDynamicLinkInput = {
  name: string;
  slug: string;
  target_url: string;
  app_id: number;
  platform_overrides?: Record<string, any> | null;
  expiration?: string | null;
  usage_limit?: number | null;
};

type CreateDynamicLinkArg = {
  object: CreateDynamicLinkInput;
};

export const createDynamicLink = createActionFunction<{
  arg: CreateDynamicLinkArg;
}>(
  async (arg) => {
    const userId = arg.session_variables['x-hasura-user-id'];
    const { object } = arg.input.arg;

    if (!userId) {
      throw new ApiError(401, 'User not authenticated');
    }

    // Get user's active subscription with plan
    const graphQL = new GraphQLRepository();
    const subscriptionResult = await graphQL.runQuery<{
      subscription: Array<{
        id: number;
        plan_id: number;
        plan: {
          id: number;
          max_dynamic_links_per_month: number | null;
        } | null;
      }>;
    }>({
      query: `
        query LoadActiveSubscriptionWithPlan($userId: String!) {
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
            plan_id
            plan {
              id
              max_dynamic_links_per_month
            }
          }
        }
      `,
      operationName: 'LoadActiveSubscriptionWithPlan',
      variables: {
        userId,
      },
    });

    const subscription = subscriptionResult.data?.subscription?.[0];
    if (!subscription) {
      throw new ApiError(403, 'Active subscription required to create dynamic links');
    }

    if (!subscription.plan) {
      throw new ApiError(500, 'Subscription plan not found');
    }

    // Get current month start date for filtering
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Count user's dynamic links created in current month
    const countResult = await graphQL.runQuery<{
      dynamic_link_aggregate: {
        aggregate: {
          count: number;
        };
      };
    }>({
      query: `
        query CountUserDynamicLinks($userId: String!, $monthStart: timestamptz!) {
          dynamic_link_aggregate(
            where: {
              app: { owner_user_id: { _eq: $userId } }
              created_at: { _gte: $monthStart }
            }
          ) {
            aggregate {
              count
            }
          }
        }
      `,
      operationName: 'CountUserDynamicLinks',
      variables: {
        userId,
        monthStart: currentMonthStart.toISOString(),
      },
    });

    const currentCount = countResult.data?.dynamic_link_aggregate?.aggregate?.count || 0;
    const maxAllowed = subscription.plan.max_dynamic_links_per_month;

    // Check limit (null means unlimited)
    if (maxAllowed !== null && currentCount >= maxAllowed) {
      throw new ApiError(
        400,
        `Monthly dynamic link limit reached. You have created ${currentCount} of ${maxAllowed} allowed links this month.`
      );
    }

    // Verify the app belongs to the user
    const appCheck = await graphQL.runQuery<{
      app_by_pk: { owner_user_id: string } | null;
    }>({
      query: `
        query CheckAppOwnership($appId: Int!) {
          app_by_pk(id: $appId) {
            owner_user_id
          }
        }
      `,
      operationName: 'CheckAppOwnership',
      variables: {
        appId: object.app_id,
      },
    });

    const app = appCheck.data?.app_by_pk;
    if (!app) {
      throw new ApiError(404, 'App not found');
    }

    if (app.owner_user_id !== userId) {
      throw new ApiError(403, 'You do not have permission to create links for this app');
    }

    // Create the dynamic link
    const createResult = await graphQL.runQuery<{
      insert_dynamic_link_one: DynamicLink;
    }>({
      query: `
        mutation CreateDynamicLink($object: dynamic_link_insert_input!) {
          insert_dynamic_link_one(object: $object) {
            id
            created_at
            updated_at
            app_id
            name
            slug
            target_url
            platform_overrides
            expiration
            usage_limit
          }
        }
      `,
      operationName: 'CreateDynamicLink',
      variables: {
        object,
      },
    });

    if (!createResult.data?.insert_dynamic_link_one) {
      throw new ApiError(500, 'Failed to create dynamic link');
    }

    logger.log('Dynamic link created successfully', {
      userId,
      linkId: createResult.data.insert_dynamic_link_one.id,
      appId: object.app_id,
    });

    return createResult.data.insert_dynamic_link_one;
  },
  { secrets: ['HASURA_GRAPHQL_ADMIN_SECRET'], memory: '256MiB' }
);


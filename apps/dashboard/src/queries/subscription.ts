import { gql } from '@apollo/client';
import { useLazyQuery, useQuery } from '@apollo/client/react';

const GET_SUBSCRIPTION = gql`
  query GetSubscription($userId: String!) {
    subscription(
      where: { user_id: { _eq: $userId }, deleted_at: { _is_null: true } }
      order_by: { created_at: desc }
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
      plan {
        id
        name
        slug
        monthly_cost_cents
        currency
        max_apps
        max_dynamic_links_per_month
        features
      }
    }
  }
`;

const GET_ACTIVE_SUBSCRIPTION = gql`
  query GetActiveSubscription($userId: String!) {
    subscription(
      where: {
        user_id: { _eq: $userId }
        status: { _in: ["active", "trialing"] }
        current_period_end: { _gte: "now()" }
        deleted_at: { _is_null: true }
      }
      order_by: { created_at: desc }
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
      plan {
        id
        name
        slug
        monthly_cost_cents
        currency
        max_apps
        max_dynamic_links_per_month
        features
      }
    }
  }
`;

export function getSubscription() {
  return useQuery<{
    subscription: Array<import('../models/subscription').Subscription>;
  }>(GET_SUBSCRIPTION, {
    errorPolicy: 'all',
  });
}

export function getActiveSubscription() {
  return useLazyQuery<{
    subscription: Array<import('../models/subscription').Subscription>;
  }>(GET_ACTIVE_SUBSCRIPTION, {
    errorPolicy: 'all',
    fetchPolicy: 'network-only',
  });
}

import { Subscription, SystemRole, User, UserProfile } from '../models';
import { mutate, query } from './base';

export function getUser() {
  return query<
    {
      user_by_pk: User;
    },
    {
      id: string;
    }
  >(`
  query GetUser($id: String!) {
    user_by_pk(id: $id) {
      id
      created_at
      email
      updated_at
    }
  }
`);
}

export function getUserCompleteData() {
  return query<
    {
      user_by_pk: User;
      user_profile?: UserProfile[];
      subscription: Subscription[];
      getRoles: {
        all_roles: SystemRole[];
        role: SystemRole;
      };
    },
    {
      id: string;
    }
  >(`
  query GetUserCompleteData($id: String!) {
    user_by_pk(id: $id) {
      id
      created_at
      email
      updated_at
    }
    user_profile(where: { user_id: { _eq: $id } }, limit: 1) {
      id
      created_at
      date_of_birth
      name
      picture
      updated_at
      user_id
    }
    subscription(
      where: { user_id: { _eq: $id }, deleted_at: { _is_null: true } }
      order_by: { created_at: desc }
      limit: 1
    ) {
      id
      created_at
      updated_at
      user_id
      plan_id
      status
      current_period_start
      current_period_end
      canceled_at
      cancel_at_period_end
      quantity
      stripe_subscription_id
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
`);
  // getRoles(arg: { userId: $id }) {
  //   all_roles
  //   role
  // }
}

export function loadUsersPaginated() {
  return query<
    {
      user: (User & {
        user_profile: UserProfile;
      })[];
      user_aggregate: {
        aggregate: {
          count: number;
        };
      };
    },
    {
      limit: number;
      offset: number;
    }
  >(`
    query LoadUsersPaginated($limit: Int!, $offset: Int!) {
      user(limit: $limit, offset: $offset, order_by: {created_at: desc}) {
        id
        created_at
        email
        updated_at
        user_profile {
          id
          name
          date_of_birth
          picture
          created_at
          updated_at
          user_id
        }
      }
      user_aggregate {
        aggregate {
          count
        }
      }
    }
  `);
}

export function createUser() {
  return mutate<
    {
      insert_user_one: User;
    },
    {
      id: string;
      email: string;
      first_name: string;
      last_name: string;
      preferred_locale: string;
    }
  >(`
  mutation InsertUser(
    $id: String!
    $email: String!
    $first_name: String!
    $last_name: String!
    $preferred_locale: String!
  ) {
    insert_user_one(
      object: {
        id: $id
        email: $email
        first_name: $first_name
        last_name: $last_name
        preferred_locale: $preferred_locale
      }
    ) {
      id
      email
      created_at
      updated_at
    }
  }
`);
}

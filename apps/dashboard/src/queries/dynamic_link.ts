import { gql } from '@apollo/client';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client/react';
import {
  CreateDynamicLink,
  DynamicLink,
  UpdateDynamicLink,
} from '../models/dynamic_link';

const LIST_DYNAMIC_LINKS = gql`
  query ListDynamicLinks($appId: Int) {
    dynamic_link(
      where: { app_id: { _eq: $appId } }
      order_by: { created_at: desc }
    ) {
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
      app {
        id
        name
        slug
        dynamic_link_domain
      }
    }
  }
`;

const LIST_ALL_DYNAMIC_LINKS = gql`
  query ListAllDynamicLinks($userId: String!) {
    dynamic_link(
      where: { app: { owner_user_id: { _eq: $userId } } }
      order_by: { created_at: desc }
    ) {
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
      app {
        id
        name
        slug
        dynamic_link_domain
      }
    }
  }
`;

const GET_DYNAMIC_LINK = gql`
  query GetDynamicLink($id: Int!) {
    dynamic_link_by_pk(id: $id) {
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
      app {
        id
        dynamic_link_domain
      }
    }
  }
`;

const CREATE_DYNAMIC_LINK_ACTION = gql`
  mutation CreateDynamicLink($arg: CreateDynamicLinkInput!) {
    createDynamicLink(arg: $arg) {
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
`;

const UPDATE_DYNAMIC_LINK = gql`
  mutation UpdateDynamicLink($id: Int!, $updates: dynamic_link_set_input!) {
    update_dynamic_link_by_pk(pk_columns: { id: $id }, _set: $updates) {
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
`;

const DELETE_DYNAMIC_LINK = gql`
  mutation DeleteDynamicLink($id: Int!) {
    delete_dynamic_link_by_pk(id: $id) {
      id
    }
  }
`;

type LinkApp = {
  id: number;
  name?: string;
  slug?: string;
  dynamic_link_domain?: string | null;
};

export function listDynamicLinks() {
  return useLazyQuery<{
    dynamic_link: Array<DynamicLink & { app?: LinkApp }>;
  }>(LIST_DYNAMIC_LINKS, {
    errorPolicy: 'all',
  });
}

export function listAllDynamicLinks() {
  return useLazyQuery<{
    dynamic_link: Array<DynamicLink & { app?: LinkApp }>;
  }>(LIST_ALL_DYNAMIC_LINKS, {
    errorPolicy: 'all',
  });
}

export function listUserDynamicLinks(userId?: string) {
  return useQuery<
    { dynamic_link: Array<DynamicLink & { app?: LinkApp }> },
    { userId: string }
  >(LIST_ALL_DYNAMIC_LINKS, {
    variables: { userId: userId ?? '' },
    skip: !userId,
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });
}

export function getDynamicLink() {
  return useLazyQuery<{
    dynamic_link_by_pk: DynamicLink & { app?: LinkApp };
  }>(GET_DYNAMIC_LINK, {
    errorPolicy: 'all',
  });
}

export function createDynamicLink() {
  return useMutation<
    { createDynamicLink: DynamicLink },
    { arg: { object: CreateDynamicLink } }
  >(CREATE_DYNAMIC_LINK_ACTION);
}

export function updateDynamicLink() {
  return useMutation<
    { update_dynamic_link_by_pk: DynamicLink },
    { id: number; updates: UpdateDynamicLink }
  >(UPDATE_DYNAMIC_LINK);
}

export function deleteDynamicLink() {
  return useMutation<
    { delete_dynamic_link_by_pk: { id: number } },
    { id: number }
  >(DELETE_DYNAMIC_LINK);
}

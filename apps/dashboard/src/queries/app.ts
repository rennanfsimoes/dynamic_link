import { gql } from '@apollo/client';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client/react';
import { App, CreateApp, UpdateApp } from '../models/app';
import {
  AppPlatform,
  CreateAppPlatform,
  UpdateAppPlatform,
} from '../models/app_platform';

const LIST_APPS = gql`
  query ListApps($userId: String!) {
    app(
      where: { owner_user_id: { _eq: $userId }, deleted_at: { _is_null: true } }
      order_by: { created_at: desc }
    ) {
      id
      created_at
      updated_at
      owner_user_id
      name
      slug
      description
      is_active
      deleted_at
      dynamic_link_domain
    }
  }
`;

const GET_APP = gql`
  query GetApp($id: Int!) {
    app_by_pk(id: $id) {
      id
      created_at
      updated_at
      owner_user_id
      name
      slug
      description
      is_active
      deleted_at
      dynamic_link_domain
    }
  }
`;

const CREATE_APP = gql`
  mutation CreateApp($object: app_insert_input!) {
    insert_app_one(object: $object) {
      id
      created_at
      updated_at
      owner_user_id
      name
      slug
      description
      is_active
      deleted_at
      dynamic_link_domain
    }
  }
`;

const UPDATE_APP = gql`
  mutation UpdateApp($id: Int!, $updates: app_set_input!) {
    update_app_by_pk(pk_columns: { id: $id }, _set: $updates) {
      id
      created_at
      updated_at
      owner_user_id
      name
      slug
      description
      is_active
      deleted_at
      dynamic_link_domain
    }
  }
`;

const DELETE_APP = gql`
  mutation DeleteApp($id: Int!) {
    update_app_by_pk(pk_columns: { id: $id }, _set: { deleted_at: "now()" }) {
      id
    }
  }
`;

const LIST_APP_PLATFORMS = gql`
  query ListAppPlatforms($appId: Int!) {
    app_platform(
      where: { app_id: { _eq: $appId } }
      order_by: { created_at: desc }
    ) {
      id
      created_at
      updated_at
      app_id
      platform
      package_name
      android_sha256_cert_fingerprint
      ios_bundle_id
      apple_app_team_id
      android_store_link
      ios_store_link
    }
  }
`;

const CREATE_APP_PLATFORM = gql`
  mutation CreateAppPlatform($object: app_platform_insert_input!) {
    insert_app_platform_one(object: $object) {
      id
      created_at
      updated_at
      app_id
      platform
      package_name
      android_sha256_cert_fingerprint
      ios_bundle_id
      apple_app_team_id
      android_store_link
      ios_store_link
    }
  }
`;

const UPDATE_APP_PLATFORM = gql`
  mutation UpdateAppPlatform($id: Int!, $updates: app_platform_set_input!) {
    update_app_platform_by_pk(pk_columns: { id: $id }, _set: $updates) {
      id
      created_at
      updated_at
      app_id
      platform
      package_name
      android_sha256_cert_fingerprint
      ios_bundle_id
      apple_app_team_id
      android_store_link
      ios_store_link
    }
  }
`;

const DELETE_APP_PLATFORM = gql`
  mutation DeleteAppPlatform($id: Int!) {
    delete_app_platform_by_pk(id: $id) {
      id
    }
  }
`;

export function listApps() {
  return useLazyQuery<{ app: App[] }>(LIST_APPS, {
    errorPolicy: 'all',
  });
}

export function listUserApps(userId?: string) {
  return useQuery<{ app: App[] }, { userId: string }>(LIST_APPS, {
    variables: { userId: userId ?? '' },
    skip: !userId,
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });
}

export function getApp() {
  return useLazyQuery<{ app_by_pk: App }>(GET_APP, {
    errorPolicy: 'all',
  });
}

export function createApp() {
  return useMutation<{ insert_app_one: App }, { object: CreateApp }>(
    CREATE_APP
  );
}

export function updateApp() {
  return useMutation<
    { update_app_by_pk: App },
    { id: number; updates: UpdateApp }
  >(UPDATE_APP);
}

export function deleteApp() {
  return useMutation<{ update_app_by_pk: { id: number } }, { id: number }>(
    DELETE_APP
  );
}

export function listAppPlatforms() {
  return useLazyQuery<{ app_platform: AppPlatform[] }>(LIST_APP_PLATFORMS, {
    errorPolicy: 'all',
  });
}

export function createAppPlatform() {
  return useMutation<
    { insert_app_platform_one: AppPlatform },
    { object: CreateAppPlatform }
  >(CREATE_APP_PLATFORM);
}

export function updateAppPlatform() {
  return useMutation<
    { update_app_platform_by_pk: AppPlatform },
    { id: number; updates: UpdateAppPlatform }
  >(UPDATE_APP_PLATFORM);
}

export function deleteAppPlatform() {
  return useMutation<
    { delete_app_platform_by_pk: { id: number } },
    { id: number }
  >(DELETE_APP_PLATFORM);
}

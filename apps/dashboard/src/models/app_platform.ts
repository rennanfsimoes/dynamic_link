export type AppPlatform = {
  id: number;
  created_at: string;
  updated_at: string;
  app_id: number;
  platform: string;
  package_name: string;
  android_sha256_cert_fingerprint: string;
  ios_bundle_id: string;
  apple_app_team_id: string;
  android_store_link: string;
  ios_store_link: string;
};

export type CreateAppPlatform = Omit<AppPlatform, 'id' | 'created_at' | 'updated_at'>;

export type UpdateAppPlatform = Partial<
  Pick<
    AppPlatform,
    | 'package_name'
    | 'android_sha256_cert_fingerprint'
    | 'ios_bundle_id'
    | 'apple_app_team_id'
    | 'android_store_link'
    | 'ios_store_link'
  >
>;


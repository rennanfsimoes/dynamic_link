export type AssociationPlatformRow = {
  platform: string;
  package_name: string;
  android_sha256_cert_fingerprint: string;
  ios_bundle_id: string;
  apple_app_team_id: string;
};

export type PublicPlatform = {
  android_store_link: string;
  ios_store_link: string;
};

export type PublicDynamicLink = {
  id: number;
  name: string;
  slug: string;
  target_url: string;
  platform_overrides: Record<string, any> | null;
  app: {
    dynamic_link_domain: string | null;
    app_platforms: PublicPlatform[];
  } | null;
};

export type RecoveredLink = {
  click_id: number;
  slug: string;
  name: string;
  target_url: string;
  platform_overrides: Record<string, any> | null;
};

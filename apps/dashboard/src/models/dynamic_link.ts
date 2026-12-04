export type DynamicLink = {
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

export type CreateDynamicLink = Pick<
  DynamicLink,
  'app_id' | 'name' | 'slug' | 'target_url' | 'platform_overrides' | 'expiration' | 'usage_limit'
>;

export type UpdateDynamicLink = Partial<
  Pick<
    DynamicLink,
    'name' | 'slug' | 'target_url' | 'platform_overrides' | 'expiration' | 'usage_limit'
  >
>;


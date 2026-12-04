export type App = {
  id: number;
  created_at: string;
  updated_at: string;
  owner_user_id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  deleted_at: string | null;
  dynamic_link_domain: string | null;
};

export type CreateApp = Pick<
  App,
  'name' | 'slug' | 'description' | 'owner_user_id' | 'dynamic_link_domain'
>;

export type UpdateApp = Partial<
  Pick<App, 'name' | 'slug' | 'description' | 'is_active' | 'dynamic_link_domain'>
>;


export type Plan = {
  id: number;
  name: string;
  slug: string;
  monthly_cost_cents: number;
  currency: string;
  max_apps: number;
  max_dynamic_links_per_month: number | null;
  features: Record<string, any> | null;
  is_public?: boolean;
  interval?: string;
  stripe_price_id?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
};

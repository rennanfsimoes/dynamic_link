export type Plan = {
  id: number;
  name: string;
  slug: string;
  monthly_cost_cents: number;
  currency: string;
  max_apps: number;
  max_dynamic_links_per_month: number | null;
  stripe_price_id: string;
  interval: string;
};

export type Subscription = {
  id: number;
  created_at: string;
  updated_at: string;
  user_id: string;
  stripe_subscription_id: string;
  plan_id: number;
  status: string;
  current_period_start: string;
  current_period_end: string;
  canceled_at: string | null;
  cancel_at_period_end: boolean;
  quantity: number;
  raw: Record<string, any>;
  deleted_at: string | null;
  plan?: {
    id: number;
    name: string;
    slug: string;
    monthly_cost_cents: number;
    currency: string;
    max_apps: number;
    max_dynamic_links_per_month: number | null;
    features: Record<string, any> | null;
    interval?: string;
  };
};


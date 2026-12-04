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
};

export type CreateSubscription = Pick<
  Subscription,
  | 'user_id'
  | 'stripe_subscription_id'
  | 'plan_id'
  | 'status'
  | 'current_period_start'
  | 'current_period_end'
  | 'canceled_at'
  | 'cancel_at_period_end'
  | 'quantity'
  | 'raw'
>;

export type UpdateSubscription = Partial<
  Pick<
    Subscription,
    | 'status'
    | 'current_period_start'
    | 'current_period_end'
    | 'canceled_at'
    | 'cancel_at_period_end'
    | 'quantity'
    | 'raw'
  >
>;


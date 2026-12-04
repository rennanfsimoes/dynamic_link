export type UserPlanStripeSession = {
  id: number;
  created_at: string;
  updated_at: string;
  user_id: string;
  plan_id: number;
  stripe_session_id: string;
};

export type CreateUserPlanStripeSession = Pick<
  UserPlanStripeSession,
  'plan_id' | 'stripe_session_id' | 'user_id'
>;

import { Plan } from '../models';
import { query } from './base';

export function loadPlans() {
  return query<{
    plan: Plan[];
  }>(`
  query LoadPlans @cached {
    plan(where: { is_public: { _eq: true }, deleted_at: { _is_null: true } }) {
      id
      name
      slug
      monthly_cost_cents
      currency
      max_apps
      max_dynamic_links_per_month
      features
      is_public
      interval
      stripe_price_id
    }
  }
`);
}

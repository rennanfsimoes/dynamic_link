import { GraphQLRepository } from '../graphql';
import { Plan } from './model';

export class PlanRepo {
  constructor(
    private readonly _graphQL: GraphQLRepository = new GraphQLRepository()
  ) {}

  loadAll(): Promise<Plan[]> {
    return this._graphQL
      .runQuery<{
        plan: Plan[];
      }>({
        query: `
          query LoadPlans {
            plan(where: {is_public: {_eq: true}, deleted_at: {_is_null: true}}) {
              id
              name
              slug
              monthly_cost_cents
              currency
              max_apps
              max_dynamic_links_per_month
              stripe_price_id
              interval
            }
          }
        `,
        operationName: 'LoadPlans',
        variables: {},
      })
      .then(({ data }) => data.plan);
  }
}

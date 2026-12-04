import { GraphQLRepository } from '../graphql';
import { CreateUserPlanStripeSession, UserPlanStripeSession } from './model';

export class UserPlanStripeSessionRepo {
  constructor(
    private readonly _graphQL: GraphQLRepository = new GraphQLRepository()
  ) {}

  create(object: CreateUserPlanStripeSession): Promise<UserPlanStripeSession> {
    return this._graphQL
      .runQuery<{
        insert_user_plan_stripe_session_one: UserPlanStripeSession;
      }>({
        query: `
          mutation InsertUserPlanStripeSession($object: user_plan_stripe_session_insert_input!) {
            insert_user_plan_stripe_session_one(object: $object) {
              created_at
              id
              plan_id
              stripe_session_id
              updated_at
              user_id
            }
          }
        `,
        operationName: 'InsertUserPlanStripeSession',
        variables: {
          object,
        },
      })
      .then(({ data }) => data.insert_user_plan_stripe_session_one);
  }
}

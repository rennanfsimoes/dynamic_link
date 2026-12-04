import { GraphQLRepository } from '../graphql';
import { CreateWebhookEvent, WebhookEvent } from './model';

export class WebhookEventRepo {
  constructor(
    private readonly _graphQL: GraphQLRepository = new GraphQLRepository()
  ) {}

  create(object: CreateWebhookEvent): Promise<WebhookEvent> {
    return this._graphQL
      .runQuery<{
        insert_webhook_event_one: WebhookEvent;
      }>({
        query: `
          mutation InsertWebhookEvent($object: webhook_event_insert_input!) {
            insert_webhook_event_one(object: $object) {
              id
              created_at
              updated_at
              source
              event_type
              payload
              processed
              processed_at
            }
          }
        `,
        operationName: 'InsertWebhookEvent',
        variables: {
          object,
        },
      })
      .then(({ data }) => data.insert_webhook_event_one);
  }
}


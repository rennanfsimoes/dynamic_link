import axios, { AxiosInstance } from 'axios';
import { defineSecret, defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions/v1';
import { hasuraOrigin } from './endpoint';
import { GraphQLQuery, GraphQLResponse } from './graphql';
import { IGraphQL } from './IGraphQL';

const hasuraGraphqlEndpoint = defineString('HASURA_GRAPHQL_ENDPOINT');

export class GraphQLRepository implements IGraphQL {
  private _http: AxiosInstance;

  constructor(
    baseURL = hasuraOrigin(hasuraGraphqlEndpoint.value()),
    secret = defineSecret('HASURA_GRAPHQL_ADMIN_SECRET').value()
  ) {
    this._http = axios.create({
      baseURL,
      headers: {
        'content-type': 'application/json',
        'x-hasura-admin-secret': secret,
      },
    });
  }

  runQuery<T>(query: GraphQLQuery): Promise<GraphQLResponse<T>> {
    logger.debug(`Running operation ${query.operationName}`, { query });
    return this._http
      .post<GraphQLResponse<T>>('/v1/graphql', query)
      .then((res) => res.data);
  }

  createTask(url: string, date: Date, payload: any): Promise<string> {
    const tasksUrl = defineString('TASKS_URL').value();
    return this._http
      .post<{
        event_id: string;
        message: string;
      }>('/v1/metadata', {
        type: 'create_scheduled_event',
        args: {
          webhook: `${tasksUrl}/${url}`,
          schedule_at: date.toISOString(),
          payload,
        },
      })
      .then((res) => res.data.event_id);
  }

  cancelTask(eventId: string): Promise<void> {
    return this._http
      .post('/v1/metadata', {
        type: 'delete_scheduled_event',
        args: {
          type: 'one_off',
          event_id: eventId,
        },
      })
      .then();
  }
}

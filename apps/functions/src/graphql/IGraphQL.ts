import { GraphQLQuery, GraphQLResponse } from '../../models';

export interface IGraphQL {
  runQuery<T>(query: GraphQLQuery): Promise<GraphQLResponse<T>>;
  createTask(url: string, date: Date, payload: any): Promise<string>;
  cancelTask(eventId: string): Promise<void>;
}

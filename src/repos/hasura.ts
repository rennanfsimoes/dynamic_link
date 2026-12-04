import axios, { AxiosInstance } from "axios";
import { hasuraOrigin } from "./endpoint";

export type GraphQLQuery = {
  query: string;
  operationName: string;
  variables?: { [key: string]: any };
};

export type GraphQLResponse<T = any> =
  | {
      data: T;
    }
  | {
      errors: any;
    };

export class GraphQLRepository {
  private _http: AxiosInstance;

  constructor(
    baseURL = hasuraOrigin(process.env.HASURA_GRAPHQL_ENDPOINT),
    secret = process.env.HASURA_GRAPHQL_ADMIN_SECRET
  ) {
    this._http = axios.create({
      baseURL,
      headers: {
        "content-type": "application/json",
        "x-hasura-admin-secret": secret,
      },
    });
  }

  runQuery<T>(query: GraphQLQuery): Promise<GraphQLResponse<T>> {
    // console.log(
    //   `Running operation ${query.operationName}`,
    //   JSON.stringify({ query })
    // );
    return this._http
      .post<GraphQLResponse<T>>("/v1/graphql", query)
      .then((res) => {
        // console.log(
        //   `Executed operation ${query.operationName}`,
        //   JSON.stringify({
        //     data: res.data,
        //   })
        // );
        return res.data;
      });
  }
}

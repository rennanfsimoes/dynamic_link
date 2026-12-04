import axios, { AxiosInstance } from "axios";
import { executeMockGraphQL } from "../mockHasura";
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
  private _http: AxiosInstance | null;

  constructor(
    baseURL = hasuraOrigin(process.env.HASURA_GRAPHQL_ENDPOINT),
    secret = process.env.HASURA_GRAPHQL_ADMIN_SECRET
  ) {
    if (
      baseURL &&
      secret &&
      secret !== "1" &&
      baseURL !== "https://dynamic-link.hasura.app"
    ) {
      this._http = axios.create({
        baseURL,
        headers: {
          "content-type": "application/json",
          "x-hasura-admin-secret": secret,
        },
      });
    } else {
      this._http = null;
    }
  }

  async runQuery<T>(query: GraphQLQuery): Promise<GraphQLResponse<T>> {
    if (!this._http) {
      return executeMockGraphQL(query);
    }
    try {
      const res = await this._http.post<GraphQLResponse<T>>("/v1/graphql", query);
      return res.data;
    } catch (err) {
      console.warn("[AI Studio] Hasura unreachable — falling back to in-memory mock", err instanceof Error ? err.message : err);
      return executeMockGraphQL(query);
    }
  }
}

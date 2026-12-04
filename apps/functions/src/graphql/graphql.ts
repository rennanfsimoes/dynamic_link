export type GraphQLQuery = {
  query: string;
  operationName: string;
  variables?: { [key: string]: any };
};

export type GraphQLResponse<T = any> = {
  data: T;
};

export type ModelFields<T extends object> = (keyof T)[];

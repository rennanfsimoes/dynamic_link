import { DecodedIdToken } from 'firebase-admin/auth';

export type HasuraDbEventBody<T = any> = {
  created_at: string;
  delivery_info: {
    current_retry: number;
    max_retries: number;
  };
  event: {
    data: {
      new: T;
      old: T;
    };
    op: 'INSERT' | 'UPDATE' | 'DELETE' | 'MANUAL';
    session_variables: {
      'x-hasura-role': string;
    };
    trace_context: {
      span_id: string;
      trace_id: string;
    };
  };
  id: string;
  table: {
    name: string;
    schema: string;
  };
  trigger: {
    name: string;
  };
};

export type HasuraDbOneOffScheduledEventBody<T = any> = {
  created_at: string;
  id: string;
  payload: T;
  scheduled_time: string;
};

export type HasuraActionBody<T = any> = {
  action: {
    name: string;
  };
  input: T;
  session_variables: {
    'x-hasura-user-id': string;
    'x-hasura-role': string;
  };
  request_query: string;
  userToken?: DecodedIdToken;
};

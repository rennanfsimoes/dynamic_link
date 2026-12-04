import { gql, OperationVariables } from '@apollo/client';
import { useLazyQuery, useMutation } from '@apollo/client/react';

export function query<
  ReturnType,
  QueryVariables extends OperationVariables = OperationVariables
>(query: string) {
  return useLazyQuery<ReturnType, QueryVariables>(
    gql`
      ${query}
    `,
    {
      fetchPolicy: 'no-cache',
    }
  );
}

export function mutate<
  ReturnType,
  QueryVariables extends OperationVariables = OperationVariables
>(query: string) {
  return useMutation<ReturnType, QueryVariables>(
    gql`
      ${query}
    `
  );
}

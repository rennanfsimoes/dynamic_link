import { DocumentNode, gql, OperationVariables } from '@apollo/client';
import { useLazyQuery, useMutation } from '@apollo/client/react';

const documentCache = new Map<string, DocumentNode>();

function getDocument(source: string): DocumentNode {
  let doc = documentCache.get(source);
  if (!doc) {
    doc = gql`
      ${source}
    `;
    documentCache.set(source, doc);
  }
  return doc;
}

export function query<
  ReturnType,
  QueryVariables extends OperationVariables = OperationVariables
>(query: string) {
  return useLazyQuery<ReturnType, QueryVariables>(getDocument(query), {
    fetchPolicy: 'no-cache',
    errorPolicy: 'all',
  });
}

export function mutate<
  ReturnType,
  QueryVariables extends OperationVariables = OperationVariables
>(query: string) {
  return useMutation<ReturnType, QueryVariables>(getDocument(query));
}

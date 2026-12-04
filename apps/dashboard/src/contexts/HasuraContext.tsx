import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import { ApolloProvider } from '@apollo/client/react';
import { ReactNode, useEffect, useMemo, useRef } from 'react';
import { useAuth } from './AuthContext';

function hasuraGraphqlUrl(endpoint: string | undefined) {
  const origin = (endpoint || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/v1\/graphql$/, '');
  if (!origin || origin === 'https://dynamic-link.hasura.app') {
    return '/v1/graphql';
  }
  return `${origin}/v1/graphql`;
}

export const HasuraProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const tokenRef = useRef(token);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const client = useMemo(() => {
    const httpLink = new HttpLink({
      uri: hasuraGraphqlUrl(process.env.HASURA_DOMAIN),
    });

    const authLink = new SetContextLink((prevContext) => {
      const currentToken = tokenRef.current;
      return {
        headers: {
          ...prevContext.headers,
          ...(prevContext.headers?.Authorization
            ? {}
            : currentToken
            ? { Authorization: `Bearer ${currentToken}` }
            : {}),
        },
      };
    });

    return new ApolloClient({
      link: authLink.concat(httpLink),
      cache: new InMemoryCache(),
    });
  }, []);

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};

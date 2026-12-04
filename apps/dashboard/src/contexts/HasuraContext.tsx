import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import { ApolloProvider } from '@apollo/client/react';
import { ReactNode, useMemo } from 'react';
import { useAuth } from './AuthContext';

function hasuraGraphqlUrl(endpoint: string | undefined) {
  const origin = (endpoint || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/v1\/graphql$/, '');
  return `${origin}/v1/graphql`;
}

export const HasuraProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  const client = useMemo(() => {
    const httpLink = new HttpLink({
      uri: hasuraGraphqlUrl(process.env.HASURA_DOMAIN),
    });

    const authLink = new SetContextLink((prevContext) => ({
      headers: {
        ...prevContext.headers,
        ...(prevContext.headers?.Authorization
          ? {}
          : token
          ? { Authorization: `Bearer ${token}` }
          : {}),
      },
    }));

    return new ApolloClient({
      link: authLink.concat(httpLink),
      cache: new InMemoryCache(),
    });
  }, [token]);

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
};

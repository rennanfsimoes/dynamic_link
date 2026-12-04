import axios from 'axios';
import { createContext, useCallback, useContext, useMemo } from 'react';
import { useAuth } from './AuthContext';

interface ApiContextType {
  post: <Body, Response>(url: string, body?: Body) => Promise<Response>;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const ApiProvider = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuth();
  const post = useCallback(
    <Body, Response>(url: string, body?: Body) =>
      axios
        .post<Response>(url, body, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        .then((r) => r.data),
    [token]
  );

  const value = useMemo(() => ({ post }), [post]);

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
};

export function useApi() {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within a ApiProvider');
  }
  return context;
}

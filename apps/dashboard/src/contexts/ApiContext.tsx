import axios from 'axios';
import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

interface ApiContextType {
  post: <Body, Response>(url: string, body?: Body) => Promise<Response>;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const ApiProvider = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAuth();
  const getHeaders = () =>
    token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};
  return (
    <ApiContext.Provider
      value={{
        post: <Body, Response>(url: string, body?: Body) =>
          axios
            .post<Response>(url, body, { headers: getHeaders() })
            .then((r) => r.data),
      }}
    >
      {children}
    </ApiContext.Provider>
  );
};

export function useApi() {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within a ApiProvider');
  }
  return context;
}

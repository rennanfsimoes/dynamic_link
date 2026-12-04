import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Loading } from '../app/loading';
import { Plan } from '../models';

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

interface PlanContextType {
  plans: Plan[];
}

const PlanContext = createContext<PlanContextType | undefined>(undefined);

export const PlanProvider = ({ children }: { children: React.ReactNode }) => {
  const [plans, setPlans] = useState<Plan[] | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetch(hasuraGraphqlUrl(process.env.HASURA_DOMAIN), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        query: `
          query LoadPlans {
            plan(where: { is_public: { _eq: true }, deleted_at: { _is_null: true } }) {
              id
              name
              slug
              monthly_cost_cents
              currency
              max_apps
              max_dynamic_links_per_month
              features
              is_public
              interval
              stripe_price_id
            }
          }
        `,
      }),
    })
      .then((response) => response.json())
      .then((payload: { data?: { plan?: Plan[] } }) => {
        if (active) setPlans(payload.data?.plan ?? []);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof Error && error.name === 'AbortError') return;
        console.error('Error PlanProvider initial load', error);
        toast.error('Erro ao carregar planos');
        setPlans([]);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (!plans) {
    return <Loading title="Carregando planos" />;
  }

  return (
    <PlanContext.Provider value={{ plans }}>{children}</PlanContext.Provider>
  );
};

export function usePlans() {
  const context = useContext(PlanContext);
  if (!context) {
    throw new Error('usePlans must be used within a PlanProvider');
  }
  return context;
}

import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePlans, useUser } from '../../contexts';
import { generateSessionUrl } from '../../queries';
import { PlanCard } from '../plan-card';

export const Subscribe = () => {
  const [params] = useSearchParams();
  const { plans } = usePlans();
  const { hasActivePlan } = useUser();
  const [generateSubscriptionUrl, { loading, data }] = generateSessionUrl();
  const plan = plans[0];
  const subscribeTo = params.get('subscribeTo');

  useEffect(() => {
    if (!plan || hasActivePlan || !subscribeTo) return;
    if (`${plan.id}` !== subscribeTo) return;
    generateSubscriptionUrl({ variables: { planId: plan.id } });
  }, [generateSubscriptionUrl, hasActivePlan, plan, subscribeTo]);

  useEffect(() => {
    if (data?.generateSessionUrl) {
      window.location.href = data.generateSessionUrl;
    }
  }, [data]);

  if (hasActivePlan) {
    return (
      <section className="py-16">
        <div className="max-w-xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Assinatura ativa
          </h2>
          <p className="text-gray-600 mb-6">
            Você já tem o plano. Faturas e cartão ficam no billing.
          </p>
          <Link
            to="/dashboard/billing"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Abrir billing
          </Link>
        </div>
      </section>
    );
  }

  if (subscribeTo || loading || !plan) {
    return <p>Processando sua assinatura...</p>;
  }

  return (
    <section className="py-16">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
          Plano
        </h2>
        <PlanCard plan={plan} />
      </div>
    </section>
  );
};

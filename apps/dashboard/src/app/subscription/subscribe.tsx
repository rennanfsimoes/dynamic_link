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
      <section className="py-16 px-4">
        <div className="max-w-xl mx-auto bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            Assinatura ativa
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            Você já possui um plano ativo. Faturas e métodos de pagamento podem ser gerenciados no billing.
          </p>
          <Link
            to="/dashboard/billing"
            className="inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl shadow-lg shadow-blue-500/25 transition"
          >
            Abrir billing
          </Link>
        </div>
      </section>
    );
  }

  if (subscribeTo || loading || !plan) {
    return <div className="py-24 text-center text-gray-400">Processando sua assinatura...</div>;
  }

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center mb-12 text-white tracking-tight">
          Escolha seu Plano
        </h2>
        <PlanCard plan={plan} />
      </div>
    </section>
  );
};

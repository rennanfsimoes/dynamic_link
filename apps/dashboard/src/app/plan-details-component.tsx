import {
  AlertCircle,
  Calendar,
  CheckCircle,
  CreditCard,
  Layers,
  Link2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUser } from '../contexts';

export function PlanDetailsComponent() {
  const { subscription, hasActivePlan } = useUser();

  if (!hasActivePlan || !subscription) {
    return (
      <div className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-orange-400 mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">
          Nenhum plano ativo
        </h3>
        <p className="text-gray-400 mb-6 text-sm">
          Você não possui uma assinatura ativa. Escolha um plano para desbloquear todos os recursos.
        </p>
        <Link
          to="/dashboard/subscription"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl shadow-lg shadow-blue-500/25 transition"
        >
          <CreditCard size={18} />
          Escolher Plano
        </Link>
      </div>
    );
  }

  const plan = subscription.plan;
  const isValid =
    ['active', 'trialing'].includes(subscription.status) &&
    new Date(subscription.current_period_end) > new Date();
  const daysUntilExpiry = Math.ceil(
    (new Date(subscription.current_period_end).getTime() -
      new Date().getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <div className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl relative overflow-hidden space-y-8">
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-4">
          <div
            className={`p-3 rounded-2xl border ${
              isValid ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            {isValid ? (
              <CheckCircle className="h-6 w-6" />
            ) : (
              <AlertCircle className="h-6 w-6" />
            )}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">
              {plan?.name}
            </h3>
            <p className="text-sm text-gray-400">
              {isValid ? 'Plano Ativo' : 'Plano Expirado'}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-3xl font-extrabold text-white">
            {plan
              ? `${plan.currency.toUpperCase()} ${(plan.monthly_cost_cents / 100).toFixed(2)}`
              : '0.00'}
          </div>
          <div className="text-sm text-gray-400">
            por {plan?.interval || 'mês'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-300 text-sm uppercase tracking-wider mb-4">Recursos do Plano</h4>

          <div className="flex items-center gap-3.5 bg-white/5 border border-white/5 rounded-2xl p-4">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Layers size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400">Máximo de Apps</p>
              <p className="text-base font-semibold text-white">
                {plan?.max_apps || 0}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-white/5 border border-white/5 rounded-2xl p-4">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Link2 size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400">Dynamic Links</p>
              <p className="text-base font-semibold text-white">
                {plan?.max_dynamic_links_per_month ?? 'Ilimitado'}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold text-gray-300 text-sm uppercase tracking-wider mb-4">
            Detalhes da Assinatura
          </h4>

          <div className="flex items-center gap-3.5 bg-white/5 border border-white/5 rounded-2xl p-4">
            <div className="p-2 rounded-xl bg-white/10 text-gray-300">
              <CreditCard size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400">ID da Assinatura</p>
              <p className="text-sm font-mono font-semibold text-white">
                {subscription.stripe_subscription_id.slice(0, 16)}...
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-white/5 border border-white/5 rounded-2xl p-4">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Calendar size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400">Renovação / Vencimento</p>
              <p className="text-sm font-semibold text-white">
                {new Date(subscription.current_period_end).toLocaleDateString('pt-BR')} ({daysUntilExpiry > 0 ? `${daysUntilExpiry} dias restantes` : 'Expirado'})
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-white/10">
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/dashboard/billing"
            className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-3 rounded-xl text-sm transition border border-white/10 text-center"
          >
            Gerenciar Assinatura
          </Link>

          {!isValid && (
            <Link
              to="/dashboard/subscription"
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition text-center"
            >
              Renovar Assinatura
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

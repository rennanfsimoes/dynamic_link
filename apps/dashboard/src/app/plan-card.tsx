import { Link } from 'react-router-dom';
import { useAuth } from '../contexts';
import { Plan } from '../models';

export function PlanCard({ plan }: { plan: Plan }) {
  const { user } = useAuth();
  const price = (plan.monthly_cost_cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: (plan.currency || 'brl').toUpperCase(),
  });

  return (
    <div className="rounded-2xl bg-[#121212] border border-white/10 p-6 flex flex-col max-w-md mx-auto shadow-xl text-white">
      <h3 className="text-xl font-bold text-white">{plan.name}</h3>
      <div className="text-3xl font-extrabold my-4 text-white">
        {price}
        <span className="text-sm font-normal text-gray-400">/{plan.interval || 'mês'}</span>
      </div>
      <ul className="text-gray-300 flex-1 space-y-2.5 text-sm mb-6">
        <li className="flex items-center gap-2">✓ Até {plan.max_apps} apps</li>
        <li className="flex items-center gap-2">
          ✓{' '}
          {plan.max_dynamic_links_per_month == null
            ? 'Dynamic links ilimitados'
            : `Até ${plan.max_dynamic_links_per_month} dynamic links por mês`}
        </li>
      </ul>
      <Link
        to={
          user
            ? `/dashboard/subscription?subscribeTo=${plan.id}`
            : `/login?subscribeTo=${plan.id}`
        }
        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-4 py-3 rounded-xl text-center shadow-lg shadow-blue-500/25 transition"
      >
        Assinar
      </Link>
    </div>
  );
}

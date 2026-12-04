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
    <div className="bg-white rounded-2xl shadow p-6 flex flex-col max-w-md mx-auto">
      <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
      <div className="text-3xl font-bold my-4">
        {price}
        <span className="text-lg">/{plan.interval || 'mês'}</span>
      </div>
      <ul className="text-gray-600 flex-1 space-y-2">
        <li>✔ Até {plan.max_apps} apps</li>
        <li>
          ✔{' '}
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
        className="mt-6 bg-blue-600 text-white px-4 py-2 rounded-lg text-center hover:bg-blue-700 transition"
      >
        Assinar
      </Link>
    </div>
  );
}

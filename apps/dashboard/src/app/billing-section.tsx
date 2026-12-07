import { ChevronDown, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../contexts';

export function BillingSection() {
  const { subscription, hasActivePlan } = useUser();
  const [isOpen, setIsOpen] = useState(false);

  if (!hasActivePlan) {
    return (
      <Link
        to="/dashboard/subscription"
        className="px-3.5 py-2 text-sm font-medium text-amber-400 hover:text-amber-300 rounded-lg border border-amber-500/25 hover:bg-amber-500/10 transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap shrink-0"
      >
        <CreditCard size={15} />
        Assinar Plano
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-neutral-300 hover:text-white transition-colors duration-150 text-sm hover:bg-[#1E1E1E] px-3.5 py-2 rounded-lg border border-white/[0.1] whitespace-nowrap shrink-0"
      >
        <CreditCard size={15} className="text-[#0EA5E9]" />
        <span className="hidden lg:inline font-medium">
          {subscription?.plan?.name || 'Active Plan'}
        </span>
        <ChevronDown
          size={14}
          className={`transition ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-[#121212] rounded-2xl shadow-2xl border border-white/10 z-50 p-6 text-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h3 className="font-bold text-white text-base">Current Plan</h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Active</span>
          </div>

          {subscription?.plan && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Plan:</span>
                <span className="font-semibold text-white">{subscription.plan.name}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">Price:</span>
                <span className="font-semibold text-white font-mono">
                  {subscription.plan.currency.toUpperCase()}{' '}
                  {(subscription.plan.monthly_cost_cents / 100).toFixed(2)}
                  /mês
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">Max Apps:</span>
                <span className="font-semibold text-white">
                  {subscription.plan.max_apps}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">
                  Max Dynamic Links:
                </span>
                <span className="font-semibold text-white">
                  {subscription.plan.max_dynamic_links_per_month ??
                    'Unlimited'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">Renews:</span>
                <span className="font-semibold text-white">
                  {new Date(
                    subscription.current_period_end
                  ).toLocaleDateString()}
                </span>
              </div>

              <div className="pt-3 border-t border-white/10">
                <Link
                  to="/dashboard/billing"
                  className="text-blue-400 hover:text-blue-300 text-sm font-medium inline-flex items-center gap-1"
                  onClick={() => setIsOpen(false)}
                >
                  Manage Subscription &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

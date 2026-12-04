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
        className="bg-orange-500 text-white px-3 py-1 rounded-lg hover:bg-orange-600 transition flex items-center gap-2"
      >
        <CreditCard size={16} />
        Subscribe
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition"
      >
        <CreditCard size={16} />
        <span className="hidden sm:inline">
          {subscription?.plan?.name || 'Active Plan'}
        </span>
        <ChevronDown
          size={16}
          className={`transition ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Current Plan</h3>

            {subscription?.plan && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Plan:</span>
                  <span className="font-medium">{subscription.plan.name}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Price:</span>
                  <span className="font-medium">
                    {subscription.plan.currency.toUpperCase()}{' '}
                    {(subscription.plan.monthly_cost_cents / 100).toFixed(2)}
                    /month
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Max Apps:</span>
                  <span className="font-medium">
                    {subscription.plan.max_apps}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    Max Dynamic Links:
                  </span>
                  <span className="font-medium">
                    {subscription.plan.max_dynamic_links_per_month ??
                      'Unlimited'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Renews:</span>
                  <span className="font-medium">
                    {new Date(
                      subscription.current_period_end
                    ).toLocaleDateString()}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-200">
                  <Link
                    to="/dashboard/billing"
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    Manage Subscription
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

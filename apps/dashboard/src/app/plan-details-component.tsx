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
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-orange-500 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Active Plan
          </h3>
          <p className="text-gray-600 mb-4">
            You don't have an active subscription plan. Subscribe to start using
            all features.
          </p>
          <Link
            to="/dashboard/subscription"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-2"
          >
            <CreditCard size={16} />
            Choose a Plan
          </Link>
        </div>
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
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-full ${
              isValid ? 'bg-green-100' : 'bg-red-100'
            }`}
          >
            {isValid ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <AlertCircle className="h-6 w-6 text-red-600" />
            )}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {plan?.name}
            </h3>
            <p className="text-sm text-gray-600">
              {isValid ? 'Active Plan' : 'Expired Plan'}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {plan
              ? `${plan.currency.toUpperCase()} ${(plan.monthly_cost_cents / 100).toFixed(2)}`
              : '0.00'}
          </div>
          <div className="text-sm text-gray-600">
            per {plan?.interval || 'month'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 mb-3">Plan Features</h4>

          <div className="flex items-center gap-3">
            <Layers className="h-5 w-5 text-blue-600" />
            <div>
              <span className="font-medium">Max Apps:</span>
              <span className="ml-2 text-gray-600">
                {plan?.max_apps || 0}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link2 className="h-5 w-5 text-blue-600" />
            <div>
              <span className="font-medium">Max Dynamic Links:</span>
              <span className="ml-2 text-gray-600">
                {plan?.max_dynamic_links_per_month ?? 'Unlimited'}
              </span>
            </div>
          </div>

        </div>

        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 mb-3">
            Subscription Details
          </h4>

          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-gray-600" />
            <div>
              <span className="font-medium">Subscription ID:</span>
              <span className="ml-2 text-gray-600 font-mono text-sm">
                {subscription.stripe_subscription_id.slice(0, 8)}...
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-gray-600" />
            <div>
              <span className="font-medium">Renews:</span>
              <span className="ml-2 text-gray-600">
                {new Date(subscription.current_period_end).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-gray-600" />
            <div>
              <span className="font-medium">Days Remaining:</span>
              <span
                className={`ml-2 font-medium ${
                  daysUntilExpiry > 7
                    ? 'text-green-600'
                    : daysUntilExpiry > 0
                    ? 'text-orange-600'
                    : 'text-red-600'
                }`}
              >
                {daysUntilExpiry > 0 ? `${daysUntilExpiry} days` : 'Expired'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/dashboard/billing"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-center"
          >
            Manage Subscription
          </Link>

          {!isValid && (
            <Link
              to="/dashboard/subscription"
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-center"
            >
              Assinar novamente
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

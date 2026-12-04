import { Link } from 'react-router-dom';
import { CreditCard, AlertCircle } from 'lucide-react';

export const SubscriptionRequired = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-orange-100 mb-4">
            <AlertCircle className="h-8 w-8 text-orange-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Subscription Required
          </h1>
          <p className="text-gray-600 mb-6">
            You need an active subscription to access this feature. Please
            subscribe or reactivate your plan to continue.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/dashboard/subscription"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
            >
              <CreditCard size={20} />
              Subscribe Now
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-600 hover:text-gray-800 text-sm"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};


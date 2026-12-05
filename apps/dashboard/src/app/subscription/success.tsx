import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import { getActiveSubscription } from '../../queries/subscription';

export const SubscriptionSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [getSubscription, { data }] = getActiveSubscription();

  useEffect(() => {
    const sessionId = params.get('session_id');
    if (!sessionId) {
      setError('No session ID found');
      return;
    }

    if (!user?.id) {
      return;
    }

    // Start polling for subscription
    let pollCount = 0;
    const maxPolls = 9; // 90 seconds / 10 seconds = 9 polls
    const pollInterval = 10000; // 10 seconds

    const pollForSubscription = async () => {
      try {
        await getSubscription({
          variables: { userId: user.id },
        });
        pollCount++;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        console.error('Error polling for subscription', err);
      }
    };

    // Start polling immediately
    pollForSubscription();

    // Set up interval polling
    const intervalId = setInterval(() => {
      if (pollCount >= maxPolls) {
        clearInterval(intervalId);
        setError(
          'Subscription creation is taking longer than expected. Please check your payment status or contact support.'
        );
        return;
      }
      pollForSubscription();
    }, pollInterval);

    // Cleanup on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [params, user, getSubscription]);

  // Check if subscription was created
  useEffect(() => {
    if (data?.subscription && data.subscription.length > 0) {
      const subscription = data.subscription[0];
      if (
        ['active', 'trialing'].includes(subscription.status) &&
        new Date(subscription.current_period_end) > new Date()
      ) {
        toast.success('Subscription activated successfully!');
        navigate('/dashboard');
      }
    }
  }, [data, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Subscription Processing Error
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/dashboard/subscription')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
            <svg
              className="animate-spin h-6 w-6 text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Processing Your Subscription
          </h3>
          <p className="text-gray-600">
            Please wait while we confirm your payment and activate your
            subscription...
          </p>
        </div>
      </div>
    </div>
  );
};

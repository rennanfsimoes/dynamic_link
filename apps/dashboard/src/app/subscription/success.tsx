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
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400">
            <svg
              className="h-8 w-8 text-red-400"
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
          <div>
            <h3 className="text-xl font-bold text-white mb-2">
              Subscription Processing Error
            </h3>
            <p className="text-gray-400 text-sm mb-4">{error}</p>
          </div>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate('/dashboard/subscription')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
          <svg
            className="animate-spin h-8 w-8 text-blue-400"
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
        <div>
          <h3 className="text-xl font-bold text-white mb-2">
            Processing Your Subscription
          </h3>
          <p className="text-gray-400 text-sm">
            Please wait while we confirm your payment and activate your
            subscription...
          </p>
        </div>
      </div>
    </div>
  );
};

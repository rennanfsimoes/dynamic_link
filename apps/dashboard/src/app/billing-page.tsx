import { toast } from 'react-toastify';
import { useUser } from '../contexts';
import { createBillingPortalSession } from '../queries';
import { PlanDetailsComponent } from './plan-details-component';

export function BillingPage() {
  const { hasActivePlan } = useUser();
  const [openPortal, { loading }] = createBillingPortalSession();

  const open = async (flow: 'invoices' | 'payment_method') => {
    try {
      const result = await openPortal({ variables: { flow } });
      const url = result.data?.createBillingPortalSession;
      if (!url) {
        toast.error('Não foi possível abrir o portal de billing.');
        return;
      }
      window.location.href = url;
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Falha ao abrir o billing.';
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Billing & Subscription
          </h1>
          <p className="mt-2 text-gray-600">
            Veja as faturas e atualize o cartão no portal do Stripe.
          </p>
        </div>

        <PlanDetailsComponent />

        {hasActivePlan && (
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => open('invoices')}
              className="bg-white border border-gray-300 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Ver faturas
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => open('payment_method')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Atualizar cartão
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

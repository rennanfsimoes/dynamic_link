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
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Billing & Subscription
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Veja as faturas e atualize o cartão no portal seguro do Stripe.
        </p>
      </div>

      <PlanDetailsComponent />

      {hasActivePlan && (
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => open('invoices')}
            className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-5 py-3 rounded-xl text-sm font-medium transition disabled:opacity-50"
          >
            Ver faturas
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => open('payment_method')}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
          >
            Atualizar cartão
          </button>
        </div>
      )}
    </div>
  );
}

import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';

export const SubscriptionCancel = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
          <XCircle size={32} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Assinatura cancelada</h1>
          <p className="text-gray-400 text-sm">Você cancelou o processo de pagamento. Nenhuma cobrança foi realizada.</p>
        </div>
        <Link
          to="/dashboard/subscription"
          className="inline-flex items-center justify-center w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl shadow-lg shadow-blue-500/25 transition"
        >
          Tentar Novamente
        </Link>
      </div>
    </div>
  );
};

import { Link } from 'react-router-dom';
import { CreditCard, AlertCircle } from 'lucide-react';

export const SubscriptionRequired = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0B0B] text-white px-4 py-12">
      <div className="max-w-md w-full bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center relative z-10">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 mb-6">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">
            Assinatura Necessária
          </h1>
          <p className="text-gray-400 mb-8 text-sm leading-relaxed">
            Você precisa de uma assinatura ativa para acessar este recurso. Assine ou reative seu plano para continuar.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/dashboard/subscription"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2"
            >
              <CreditCard size={18} />
              Assinar Agora
            </Link>
            <Link
              to="/dashboard"
              className="text-gray-400 hover:text-white text-sm py-2 transition"
            >
              Voltar ao Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};


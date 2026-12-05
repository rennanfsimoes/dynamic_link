import { Link2, Smartphone, ArrowRight, Shield, Zap, Plus, Layers, Globe } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../contexts';
import { listAllDynamicLinks, listApps } from '../queries';

export const Dashboard = () => {
  const { user, role, subscription } = useUser();
  const [loadApps, { data: appsData }] = listApps();
  const [loadLinks, { data: linksData }] = listAllDynamicLinks();

  useEffect(() => {
    if (!user?.id || role === 'system-admin') return;
    loadApps({ variables: { userId: user.id } });
    loadLinks({ variables: { userId: user.id } });
  }, [user, role, loadApps, loadLinks]);

  const apps = appsData?.app?.length ?? 0;
  const links = linksData?.dynamic_link?.length ?? 0;

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950/60 via-[#141414] to-black border border-white/10 p-8 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-4">
              <Zap size={12} /> Painel de Controle de Alta Performance
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {role === 'system-admin' ? 'Painel Administrativo' : 'Visão Geral dos seus Links'}
            </h1>
            <p className="mt-2 text-gray-400 max-w-xl text-sm sm:text-base">
              {role === 'system-admin'
                ? 'Gerencie usuários, permissões e monitore a infraestrutura global da plataforma.'
                : 'Monitore seus aplicativos, crie links dinâmicos inteligentes e acompanhe suas conversões em tempo real.'}
            </p>
          </div>

          {role !== 'system-admin' && (
            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard/apps/create"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition transform hover:-translate-y-0.5"
              >
                <Plus size={16} /> Novo App
              </Link>
              <Link
                to="/dashboard/dynamic-links/create"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition border border-white/10 backdrop-blur-md"
              >
                <Link2 size={16} /> Novo Dynamic Link
              </Link>
            </div>
          )}
        </div>
      </div>

      {role === 'system-admin' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/dashboard/users"
            className="group relative rounded-2xl bg-[#121212] border border-white/10 p-8 hover:border-blue-500/50 transition shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition">
                <Shield size={24} />
              </div>
              <ArrowRight className="text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition" size={20} />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Gerenciar Usuários</h2>
            <p className="text-sm text-gray-400">Inspeção de contas, perfis de usuários e atribuições de privilégios globais.</p>
          </Link>
          <div className="rounded-2xl bg-[#121212] border border-white/10 p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Globe size={24} />
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Operacional</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Status da Infraestrutura</h2>
              <p className="text-sm text-gray-400">Hasura GraphQL Engine & Firebase Enterprise Firestore sincronizados.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#121212] border border-white/10 p-6 relative overflow-hidden group hover:border-blue-500/40 transition">
              <div className="absolute top-0 right-0 p-6 text-blue-500/20 group-hover:text-blue-500/30 transition">
                <Smartphone size={40} />
              </div>
              <p className="text-sm font-medium text-gray-400 mb-1">Aplicativos Cadastrados</p>
              <p className="text-3xl font-extrabold text-white">{apps}</p>
              <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/5">
                <Link to="/dashboard/apps" className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1">
                  Ver todos os apps <ArrowRight size={12} />
                </Link>
                <Layers size={16} className="text-gray-600" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#121212] border border-white/10 p-6 relative overflow-hidden group hover:border-indigo-500/40 transition">
              <div className="absolute top-0 right-0 p-6 text-indigo-500/20 group-hover:text-indigo-500/30 transition">
                <Link2 size={40} />
              </div>
              <p className="text-sm font-medium text-gray-400 mb-1">Links Dinâmicos Ativos</p>
              <p className="text-3xl font-extrabold text-white">{links}</p>
              <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/5">
                <Link to="/dashboard/dynamic-links" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1">
                  Gerenciar links <ArrowRight size={12} />
                </Link>
                <Zap size={16} className="text-gray-600" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#121212] border border-white/10 p-6 relative overflow-hidden group hover:border-emerald-500/40 transition">
              <div className="absolute top-0 right-0 p-6 text-emerald-500/20 group-hover:text-emerald-500/30 transition">
                <Zap size={40} />
              </div>
              <p className="text-sm font-medium text-gray-400 mb-1">Plano Atual</p>
              <p className="text-2xl font-bold text-white truncate">
                {subscription?.plan?.name || 'Sem plano ativo'}
              </p>
              <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/5">
                <Link to="/dashboard/billing" className="text-xs text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1">
                  Faturamento & Assinatura <ArrowRight size={12} />
                </Link>
                <Shield size={16} className="text-gray-600" />
              </div>
            </div>
          </div>

          {/* Quick Actions / Getting Started */}
          <div className="rounded-2xl bg-[#121212] border border-white/10 p-8">
            <h3 className="text-lg font-bold text-white mb-4">Comece Rápido</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <Link
                to="/dashboard/apps/create"
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition flex items-center gap-4 group"
              >
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Criar Aplicativo</h4>
                  <p className="text-xs text-gray-400">Configure seu App e domínios</p>
                </div>
              </Link>

              <Link
                to="/dashboard/dynamic-links/create"
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition flex items-center gap-4 group"
              >
                <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition">
                  <Link2 size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Gerar Dynamic Link</h4>
                  <p className="text-xs text-gray-400">Crie links com redirecionamento</p>
                </div>
              </Link>

              <Link
                to="/dashboard/profile"
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition flex items-center gap-4 group"
              >
                <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition">
                  <Shield size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Perfil & Segurança</h4>
                  <p className="text-xs text-gray-400">Atualize seus dados pessoais</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

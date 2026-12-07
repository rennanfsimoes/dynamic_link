import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import { deleteDynamicLink, listAllDynamicLinks, listApps } from '../../queries';
import { checkDynamicLinkLimit, getPlanLimitMessage } from '../../utils/planLimits';
import { LinkQr } from './link-qr';
import { publicLinkUrl } from './public-url';
import { Link2, Plus, Search, Trash2, Edit3, Smartphone, AlertTriangle } from 'lucide-react';

export const DynamicLinksList = () => {
  const { user, subscription } = useUser();
  const [selectedAppId, setSelectedAppId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadAllLinks, { data: allLinksData, loading: allLinksLoading, refetch: refetchAllLinks }] = listAllDynamicLinks();
  const [loadApps, { data: appsData }] = listApps();
  const [deleteLinkMutation] = deleteDynamicLink();

  useEffect(() => {
    if (user?.id) {
      loadAllLinks({
        variables: { userId: user.id },
      });
      loadApps({
        variables: { userId: user.id },
      });
    }
  }, [user, loadAllLinks, loadApps]);

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este link dinâmico?')) {
      return;
    }

    try {
      await deleteLinkMutation({
        variables: { id },
      });
      toast.success('Link dinâmico excluído com sucesso');
      refetchAllLinks();
    } catch (error: any) {
      toast.error(error.message || 'Falha ao excluir link dinâmico');
    }
  };

  if (allLinksLoading) {
    return <div className="p-12 text-center text-gray-400">Carregando links dinâmicos...</div>;
  }

  const allLinks = allLinksData?.dynamic_link || [];
  const apps = appsData?.app || [];

  // Filter links by selected app
  const filteredLinks = selectedAppId
    ? allLinks.filter((link) => link.app_id === selectedAppId)
    : allLinks;

  // Filter by search term
  const searchFilteredLinks = searchTerm
    ? filteredLinks.filter(
        (link) =>
          link.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          link.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
          link.target_url.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : filteredLinks;

  // Calculate limit status
  const limitCheck = checkDynamicLinkLimit(subscription, allLinks);
  const limitMessage = getPlanLimitMessage(limitCheck);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Dynamic Links</h1>
          <p className="text-sm text-gray-400 mt-1">Gerencie seus links inteligentes e regras de roteamento</p>
        </div>
        <Link
          to="/dashboard/dynamic-links/create"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
        >
          <Plus size={16} /> Novo Dynamic Link
        </Link>
      </div>

      {/* Plan Limit Banner */}
      {subscription && (
        <div
          className={`p-4 rounded-2xl border ${
            limitCheck.canCreate
              ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          } flex items-center gap-3`}
        >
          <AlertTriangle size={20} className="shrink-0" />
          <p className="text-sm">
            <strong>Limite do Plano:</strong> {limitMessage}
            {limitCheck.maxAllowed !== Infinity && (
              <span className="ml-2 font-mono">
                ({limitCheck.currentCount} / {limitCheck.maxAllowed})
              </span>
            )}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl bg-[#121212] border border-white/10 p-6 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-2">
              Filtrar por Aplicativo
            </label>
            <select
              value={selectedAppId || ''}
              onChange={(e) =>
                setSelectedAppId(e.target.value ? parseInt(e.target.value) : null)
              }
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="" className="bg-[#121212] text-white">Todos os Apps</option>
              {apps.map((app) => (
                <option key={app.id} value={app.id} className="bg-[#121212] text-white">
                  {app.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-2">
              Pesquisar
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome, slug ou URL..."
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>
          </div>
        </div>
      </div>

      {searchFilteredLinks.length === 0 ? (
        <div className="rounded-3xl bg-[#121212] border border-white/10 p-12 text-center space-y-4 shadow-2xl">
          <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
            <Link2 size={32} />
          </div>
          <h3 className="text-xl font-bold text-white">Nenhum dynamic link encontrado</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            {allLinks.length === 0
              ? "Você ainda não criou nenhum link dinâmico."
              : 'Nenhum link corresponde aos filtros selecionados.'}
          </p>
          {allLinks.length === 0 && (
            <Link
              to="/dashboard/dynamic-links/create"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
            >
              <Plus size={16} /> Criar Primeiro Dynamic Link
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {searchFilteredLinks.map((link) => (
            <div
              key={link.id}
              className="rounded-2xl bg-[#121212] border border-white/10 p-6 hover:border-blue-500/40 transition flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white">{link.name}</h3>
                    <p className="text-xs font-mono text-blue-400 mt-0.5">/{link.slug}</p>
                    {link.app && (
                      <Link
                        to={`/dashboard/apps/edit/${link.app.id}`}
                        className="text-xs text-indigo-400 hover:text-indigo-300 mt-1.5 inline-flex items-center gap-1 font-medium"
                      >
                        <Smartphone size={12} /> App: {link.app.name}
                      </Link>
                    )}
                  </div>
                </div>

                <div className="mb-6 space-y-2 bg-white/5 border border-white/5 rounded-xl p-3">
                  <div>
                    <p className="text-[11px] text-gray-400">URL de Destino</p>
                    <p className="text-xs font-mono text-gray-200 truncate mt-0.5" title={link.target_url}>
                      {link.target_url}
                    </p>
                  </div>
                  {link.expiration && (
                    <div>
                      <p className="text-[11px] text-gray-400">Expira em</p>
                      <p className="text-xs text-gray-200">
                        {new Date(link.expiration).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  )}
                  {link.usage_limit && (
                    <div>
                      <p className="text-[11px] text-gray-400">Limite de Uso</p>
                      <p className="text-xs text-gray-200">{link.usage_limit}</p>
                    </div>
                  )}
                </div>

                <div className="mb-6 bg-[#0B0B0B] border border-white/5 rounded-xl p-3">
                  <LinkQr
                    url={publicLinkUrl(
                      link.slug,
                      link.app?.dynamic_link_domain
                    )}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/5">
                <Link
                  to={`/dashboard/dynamic-links/edit/${link.id}`}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition border border-white/10"
                >
                  <Edit3 size={15} /> Editar
                </Link>
                <button
                  onClick={() => handleDelete(link.id)}
                  className="flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3.5 py-2.5 rounded-xl text-sm transition"
                  title="Excluir"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};



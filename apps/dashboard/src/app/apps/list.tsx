import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import { deleteApp, listApps } from '../../queries/app';
import { Smartphone, Plus, Trash2, Edit3 } from 'lucide-react';

export const AppsList = () => {
  const { user } = useUser();
  const [loadApps, { data, loading, refetch }] = listApps();
  const [deleteAppMutation] = deleteApp();

  useEffect(() => {
    if (user?.id) {
      loadApps({
        variables: { userId: user.id },
      });
    }
  }, [user, loadApps]);

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este aplicativo?')) {
      return;
    }

    try {
      await deleteAppMutation({
        variables: { id },
      });
      toast.success('Aplicativo excluído com sucesso');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Falha ao excluir aplicativo');
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-gray-400">Carregando aplicativos...</div>;
  }

  const apps = data?.app || [];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Meus Aplicativos</h1>
          <p className="text-sm text-gray-400 mt-1">Gerencie seus apps e domínios de Dynamic Links</p>
        </div>
        <Link
          to="/dashboard/apps/create"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
        >
          <Plus size={16} /> Novo Aplicativo
        </Link>
      </div>

      {apps.length === 0 ? (
        <div className="rounded-3xl bg-[#121212] border border-white/10 p-12 text-center space-y-4 shadow-2xl">
          <div className="h-16 w-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
            <Smartphone size={32} />
          </div>
          <h3 className="text-xl font-bold text-white">Nenhum aplicativo cadastrado</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Crie seu primeiro aplicativo para começar a gerar links inteligentes e direcionar usuários.
          </p>
          <Link
            to="/dashboard/apps/create"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
          >
            <Plus size={16} /> Criar Primeiro Aplicativo
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl bg-[#121212] border border-white/10 p-6 hover:border-blue-500/40 transition flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {app.name}
                    </h3>
                    <p className="text-xs font-mono text-blue-400 mt-0.5">/{app.slug}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      app.is_active
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                    }`}
                  >
                    {app.is_active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                {app.description && (
                  <p className="text-sm text-gray-400 mb-6 line-clamp-2">{app.description}</p>
                )}
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/5">
                <Link
                  to={`/dashboard/apps/edit/${app.id}`}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition border border-white/10"
                >
                  <Edit3 size={15} /> Editar
                </Link>
                <button
                  onClick={() => handleDelete(app.id)}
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


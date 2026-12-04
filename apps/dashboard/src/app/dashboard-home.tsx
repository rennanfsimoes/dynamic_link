import { Link2, Smartphone } from 'lucide-react';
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600 mb-8">
          {role === 'system-admin'
            ? 'Administração da conta.'
            : 'Apps e dynamic links da sua conta.'}
        </p>

        {role === 'system-admin' ? (
          <Link
            to="/dashboard/users"
            className="inline-block bg-white rounded-lg shadow-md p-6 hover:shadow-lg"
          >
            Gerenciar usuários
          </Link>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Apps</p>
                  <p className="text-2xl font-bold text-gray-900">{apps}</p>
                </div>
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Dynamic links</p>
                  <p className="text-2xl font-bold text-gray-900">{links}</p>
                </div>
                <Link2 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <p className="text-sm text-gray-600">Plano</p>
              <p className="text-2xl font-bold text-gray-900">
                {subscription?.plan?.name || 'Sem plano'}
              </p>
              <Link
                to="/dashboard/billing"
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Billing
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

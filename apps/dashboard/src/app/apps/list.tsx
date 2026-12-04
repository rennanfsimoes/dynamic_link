import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import { deleteApp, listApps } from '../../queries/app';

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
    if (!confirm('Are you sure you want to delete this app?')) {
      return;
    }

    try {
      await deleteAppMutation({
        variables: { id },
      });
      toast.success('App deleted successfully');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete app');
    }
  };

  if (loading) {
    return <div className="p-6">Loading apps...</div>;
  }

  const apps = data?.app || [];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Apps</h1>
        <Link
          to="/dashboard/apps/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Create New App
        </Link>
      </div>

      {apps.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 mb-4">You don't have any apps yet.</p>
          <Link
            to="/dashboard/apps/create"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
          >
            Create Your First App
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {app.name}
                  </h3>
                  <p className="text-sm text-gray-600">/{app.slug}</p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    app.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {app.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {app.description && (
                <p className="text-sm text-gray-600 mb-4">{app.description}</p>
              )}

              <div className="flex gap-2">
                <Link
                  to={`/dashboard/apps/edit/${app.id}`}
                  className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-center text-sm hover:bg-blue-700 transition"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(app.id)}
                  className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


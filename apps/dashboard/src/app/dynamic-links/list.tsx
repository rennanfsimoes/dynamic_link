import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import { deleteDynamicLink, listAllDynamicLinks, listApps } from '../../queries';
import { checkDynamicLinkLimit, getPlanLimitMessage } from '../../utils/planLimits';
import { LinkQr } from './link-qr';
import { publicLinkUrl } from './public-url';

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
    if (!confirm('Are you sure you want to delete this dynamic link?')) {
      return;
    }

    try {
      await deleteLinkMutation({
        variables: { id },
      });
      toast.success('Dynamic link deleted successfully');
      refetchAllLinks();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete dynamic link');
    }
  };

  if (allLinksLoading) {
    return <div className="p-6">Loading dynamic links...</div>;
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
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dynamic Links</h1>
        <Link
          to="/dashboard/dynamic-links/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Create New Dynamic Link
        </Link>
      </div>

      {/* Plan Limit Banner */}
      {subscription && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            limitCheck.canCreate
              ? 'bg-blue-50 border border-blue-200'
              : 'bg-red-50 border border-red-200'
          }`}
        >
          <p className={`text-sm ${limitCheck.canCreate ? 'text-blue-800' : 'text-red-800'}`}>
            <strong>Plan Limit:</strong> {limitMessage}
            {limitCheck.maxAllowed !== Infinity && (
              <span className="ml-2">
                ({limitCheck.currentCount} / {limitCheck.maxAllowed})
              </span>
            )}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by App
            </label>
            <select
              value={selectedAppId || ''}
              onChange={(e) =>
                setSelectedAppId(e.target.value ? parseInt(e.target.value) : null)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Apps</option>
              {apps.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, slug, or URL..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {searchFilteredLinks.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 mb-4">
            {allLinks.length === 0
              ? "You don't have any dynamic links yet."
              : 'No dynamic links match your filters.'}
          </p>
          {allLinks.length === 0 && (
            <Link
              to="/dashboard/dynamic-links/create"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
            >
              Create Your First Dynamic Link
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {searchFilteredLinks.map((link) => (
            <div
              key={link.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{link.name}</h3>
                  <p className="text-sm text-gray-600">/{link.slug}</p>
                  {link.app && (
                    <Link
                      to={`/dashboard/apps/edit/${link.app.id}`}
                      className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-block"
                    >
                      App: {link.app.name}
                    </Link>
                  )}
                </div>
              </div>

              <div className="mb-4 space-y-2">
                <div>
                  <p className="text-xs text-gray-500">Target URL</p>
                  <p className="text-sm text-gray-700 truncate" title={link.target_url}>
                    {link.target_url}
                  </p>
                </div>
                {link.expiration && (
                  <div>
                    <p className="text-xs text-gray-500">Expires</p>
                    <p className="text-sm text-gray-700">
                      {new Date(link.expiration).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {link.usage_limit && (
                  <div>
                    <p className="text-xs text-gray-500">Usage Limit</p>
                    <p className="text-sm text-gray-700">{link.usage_limit}</p>
                  </div>
                )}
              </div>

              <LinkQr
                url={publicLinkUrl(
                  link.slug,
                  link.app?.dynamic_link_domain
                )}
              />

              <div className="flex gap-2">
                <Link
                  to={`/dashboard/dynamic-links/edit/${link.id}`}
                  className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-center text-sm hover:bg-blue-700 transition"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(link.id)}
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



import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getApp, updateApp } from '../../queries/app';
import { deleteDynamicLink, listDynamicLinks } from '../../queries/dynamic_link';
import { useUser } from '../../contexts';
import { checkDynamicLinkLimit, getPlanLimitMessage } from '../../utils/planLimits';
import {
  assertPortalDomainAvailable,
  configurePortalDomain,
} from '../../queries/portal-domain';
import { NativeAppSetup } from './native-app-setup';
import { AppPlatformForm } from './platform-form';
import { PortalDomainField, portalDomainValue } from './portal-domain-field';
import { PortalDomainSetup } from './portal-domain-setup';

export const EditApp = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { subscription } = useUser();
  const [loadApp, { data, loading: loadingApp }] = getApp();
  const [updateAppMutation, { loading: updating }] = updateApp();
  const [loadLinks, { data: linksData, loading: loadingLinks, refetch: refetchLinks }] = listDynamicLinks();
  const [deleteLinkMutation] = deleteDynamicLink();
  const [configureDomain] = configurePortalDomain();
  const [assertDomain] = assertPortalDomainAvailable();
  const [savedDomain, setSavedDomain] = useState<string | null>(null);
  const [domainSync, setDomainSync] = useState({
    nonce: 0,
    mode: 'check' as 'check' | 'configure',
    previousDomain: null as string | null,
  });
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    is_active: true,
    dynamic_link_domain: '',
  });

  useEffect(() => {
    if (id) {
      loadApp({
        variables: { id: parseInt(id) },
      });
      loadLinks({
        variables: { appId: parseInt(id) },
      });
    }
  }, [id, loadApp, loadLinks]);

  useEffect(() => {
    if (data?.app_by_pk) {
      const app = data.app_by_pk;
      setFormData({
        name: app.name,
        slug: app.slug,
        description: app.description || '',
        is_active: app.is_active,
        dynamic_link_domain: app.dynamic_link_domain || '',
      });
      setSavedDomain(app.dynamic_link_domain);
    }
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id) {
      return;
    }

    const nextDomain = portalDomainValue(formData.dynamic_link_domain);
    const previousDomain = savedDomain;

    try {
      if (nextDomain && nextDomain !== previousDomain) {
        await assertDomain({
          variables: { domain: nextDomain, appId: parseInt(id) },
        });
      }
      await updateAppMutation({
        variables: {
          id: parseInt(id),
          updates: {
            name: formData.name,
            slug: formData.slug,
            description: formData.description || null,
            is_active: formData.is_active,
            dynamic_link_domain: nextDomain,
          },
        },
      });
      setSavedDomain(nextDomain);
      if (nextDomain) {
        setDomainSync({
          nonce: domainSync.nonce + 1,
          mode: 'configure',
          previousDomain,
        });
      } else if (previousDomain) {
        await configureDomain({
          variables: { appId: parseInt(id), previousDomain },
        });
      }
      toast.success('App updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update app');
    }
  };

  const handleDeleteLink = async (linkId: number) => {
    if (!confirm('Are you sure you want to delete this dynamic link?')) {
      return;
    }

    try {
      await deleteLinkMutation({
        variables: { id: linkId },
      });
      toast.success('Dynamic link deleted successfully');
      refetchLinks();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete dynamic link');
    }
  };

  if (loadingApp) {
    return <div className="p-6">Loading app...</div>;
  }

  if (!data?.app_by_pk) {
    return <div className="p-6">App not found</div>;
  }

  const links = linksData?.dynamic_link || [];
  const limitCheck = checkDynamicLinkLimit(subscription, links);
  const limitMessage = getPlanLimitMessage(limitCheck);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit App</h1>

      <div className="space-y-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              App Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Slug *
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              pattern="[a-z0-9-]+"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <PortalDomainField
            value={formData.dynamic_link_domain}
            onChange={(dynamic_link_domain) =>
              setFormData({ ...formData, dynamic_link_domain })
            }
          />
          {id &&
            savedDomain &&
            (portalDomainValue(formData.dynamic_link_domain) || null) ===
              savedDomain && (
              <PortalDomainSetup
                appId={parseInt(id)}
                domain={savedDomain}
                sync={domainSync}
              />
            )}
          {(portalDomainValue(formData.dynamic_link_domain) || null) !==
            savedDomain && (
            <p className="mb-4 text-sm text-gray-600">
              {portalDomainValue(formData.dynamic_link_domain)
                ? 'Salve o app para registrar este domínio e gerar as instruções de DNS.'
                : 'Salve o app para remover o domínio do portal.'}
            </p>
          )}

          <div className="mb-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
                className="mr-2"
              />
              <span className="text-sm font-medium text-gray-700">
                Active
              </span>
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={updating}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {updating ? 'Updating...' : 'Update App'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard/apps')}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>

        <NativeAppSetup domain={formData.dynamic_link_domain} />

        <AppPlatformForm appId={parseInt(id!)} />

        {/* Dynamic Links Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Dynamic Links</h2>
            <Link
              to={`/dashboard/dynamic-links/create?appId=${id}`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
            >
              Create Dynamic Link
            </Link>
          </div>

          {/* Plan Limit Status */}
          {subscription && (
            <div
              className={`mb-4 p-3 rounded-lg ${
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

          {loadingLinks ? (
            <p className="text-gray-600">Loading dynamic links...</p>
          ) : links.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No dynamic links for this app yet.</p>
              <Link
                to={`/dashboard/dynamic-links/create?appId=${id}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
              >
                Create Your First Dynamic Link
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{link.name}</h3>
                        <span className="text-sm text-gray-500">/{link.slug}</span>
                      </div>
                      <p className="text-sm text-gray-600 truncate" title={link.target_url}>
                        {link.target_url}
                      </p>
                      <div className="flex gap-4 mt-2 text-xs text-gray-500">
                        {link.expiration && (
                          <span>Expires: {new Date(link.expiration).toLocaleDateString()}</span>
                        )}
                        {link.usage_limit && (
                          <span>Limit: {link.usage_limit}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Link
                        to={`/dashboard/dynamic-links/edit/${link.id}`}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteLink(link.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


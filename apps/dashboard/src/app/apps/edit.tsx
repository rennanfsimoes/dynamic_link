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
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Edit App</h1>
        <p className="text-sm text-gray-400 mt-1">Gerencie as configurações do seu aplicativo e plataformas</p>
      </div>

      <div className="space-y-8">
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl space-y-6"
        >
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              App Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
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
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono"
              required
              pattern="[a-z0-9-]+"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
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
            <p className="text-sm text-gray-400">
              {portalDomainValue(formData.dynamic_link_domain)
                ? 'Salve o app para registrar este domínio e gerar as instruções de DNS.'
                : 'Salve o app para remover o domínio do portal.'}
            </p>
          )}

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
                className="h-4 w-4 rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-300">
                Active
              </span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={updating}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
            >
              {updating ? 'Updating...' : 'Update App'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard/apps')}
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium px-5 py-3 rounded-xl text-sm transition"
            >
              Cancel
            </button>
          </div>
        </form>

        <NativeAppSetup domain={formData.dynamic_link_domain} />

        <AppPlatformForm appId={parseInt(id!)} />

        {/* Dynamic Links Section */}
        <div className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">Dynamic Links</h2>
            <Link
              to={`/dashboard/dynamic-links/create?appId=${id}`}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-4 py-2 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
            >
              Create Dynamic Link
            </Link>
          </div>

          {/* Plan Limit Status */}
          {subscription && (
            <div
              className={`p-4 rounded-2xl border ${
                limitCheck.canCreate
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              <p className="text-sm">
                <strong>Plan Limit:</strong> {limitMessage}
                {limitCheck.maxAllowed !== Infinity && (
                  <span className="ml-2 font-mono">
                    ({limitCheck.currentCount} / {limitCheck.maxAllowed})
                  </span>
                )}
              </p>
            </div>
          )}

          {loadingLinks ? (
            <p className="text-gray-400">Loading dynamic links...</p>
          ) : links.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-4">No dynamic links for this app yet.</p>
              <Link
                to={`/dashboard/dynamic-links/create?appId=${id}`}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
              >
                Create Your First Dynamic Link
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="bg-white/5 border border-white/5 rounded-2xl p-4 hover:border-white/20 transition flex justify-between items-start"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-bold text-white">{link.name}</h3>
                      <span className="text-xs font-mono text-blue-400">/{link.slug}</span>
                    </div>
                    <p className="text-xs font-mono text-gray-300 truncate" title={link.target_url}>
                      {link.target_url}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-400">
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
                      className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDeleteLink(link.id)}
                      className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                    >
                      Delete
                    </button>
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


import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import {
  createDynamicLink,
  listUserApps,
  listUserDynamicLinks,
} from '../../queries';
import { checkDynamicLinkLimit, getPlanLimitMessage } from '../../utils/planLimits';
import { LinkQr } from './link-qr';
import { publicLinkUrl } from './public-url';

export const CreateDynamicLink = () => {
  const { user, subscription } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillAppId = searchParams.get('appId');
  const [createLinkMutation, { loading }] = createDynamicLink();
  const {
    data: appsData,
    loading: appsLoading,
    error: appsError,
  } = listUserApps(user?.id);
  const { data: allLinksData } = listUserDynamicLinks(user?.id);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    target_url: '',
    app_id: prefillAppId ? parseInt(prefillAppId) : 0,
    platform_overrides: '',
    expiration: '',
    usage_limit: '',
  });
  const [jsonError, setJsonError] = useState<string | null>(null);

  const validateJson = (jsonString: string): boolean => {
    if (!jsonString.trim()) {
      setJsonError(null);
      return true;
    }
    try {
      JSON.parse(jsonString);
      setJsonError(null);
      return true;
    } catch (e) {
      setJsonError('Invalid JSON format');
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      toast.error('User not found');
      return;
    }

    if (!formData.name || !formData.slug || !formData.target_url || !formData.app_id) {
      toast.error('Name, slug, target URL, and app are required');
      return;
    }

    // Validate JSON
    if (formData.platform_overrides && !validateJson(formData.platform_overrides)) {
      toast.error('Please fix JSON errors in platform overrides');
      return;
    }

    // Check plan limits
    const allLinks = allLinksData?.dynamic_link || [];
    const limitCheck = checkDynamicLinkLimit(subscription, allLinks);
    if (!limitCheck.canCreate) {
      toast.error(getPlanLimitMessage(limitCheck));
      return;
    }

    try {
      const result = await createLinkMutation({
        variables: {
          arg: {
            object: {
              name: formData.name,
              slug: formData.slug,
              target_url: formData.target_url,
              app_id: formData.app_id,
              platform_overrides: formData.platform_overrides
                ? JSON.parse(formData.platform_overrides)
                : null,
              expiration: formData.expiration || null,
              usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
            },
          },
        },
      });

      if (result.data?.createDynamicLink) {
        toast.success('Dynamic link created successfully');
        navigate(`/dashboard/dynamic-links/edit/${result.data.createDynamicLink.id}`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to create dynamic link');
    }
  };

  const apps = appsData?.app || [];
  const allLinks = allLinksData?.dynamic_link || [];
  const limitCheck = checkDynamicLinkLimit(subscription, allLinks);
  const limitMessage = getPlanLimitMessage(limitCheck);

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Create New Dynamic Link</h1>
        <p className="text-sm text-gray-400 mt-1">Configure o redirecionamento inteligente e parâmetros do link</p>
      </div>

      {/* Plan Limit Warning */}
      {subscription && !limitCheck.canCreate && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300">
          <p className="text-sm">
            <strong>Limit Reached:</strong> {limitMessage}
          </p>
        </div>
      )}

      {subscription && limitCheck.canCreate && limitCheck.maxAllowed !== Infinity && (
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-300">
          <p className="text-sm">
            <strong>Plan Limit:</strong> {limitMessage}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            required
            placeholder="Nome do link"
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
            placeholder="ex: promo-2026"
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Only lowercase letters, numbers, and hyphens allowed
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Target URL *
          </label>
          <input
            type="url"
            value={formData.target_url}
            onChange={(e) =>
              setFormData({ ...formData, target_url: e.target.value })
            }
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            required
            placeholder="https://example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            App *
          </label>
          <select
            value={formData.app_id || ''}
            onChange={(e) =>
              setFormData({ ...formData, app_id: parseInt(e.target.value) })
            }
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            required
            disabled={appsLoading && apps.length === 0}
          >
            <option value="" className="bg-[#121212] text-white">
              {appsLoading && apps.length === 0 ? 'Loading apps...' : 'Select an app'}
            </option>
            {apps.map((app) => (
              <option key={app.id} value={app.id} className="bg-[#121212] text-white">
                {app.name}
              </option>
            ))}
          </select>
          {appsError && apps.length === 0 && (
            <p className="text-xs text-red-400 mt-1.5">
              Could not load your apps. Refresh the page and try again.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Platform Overrides (JSON)
          </label>
          <textarea
            value={formData.platform_overrides}
            onChange={(e) => {
              setFormData({ ...formData, platform_overrides: e.target.value });
              validateJson(e.target.value);
            }}
            rows={5}
            className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-xs ${
              jsonError ? 'border-red-500' : 'border-white/10'
            }`}
            placeholder='{"android": {"deep_link": "..."}, "ios": {"deep_link": "..."}}'
          />
          {jsonError && (
            <p className="text-xs text-red-400 mt-1.5">{jsonError}</p>
          )}
          <p className="text-xs text-gray-400 mt-1.5">
            Optional JSON object for platform-specific overrides
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Expiration
          </label>
          <input
            type="datetime-local"
            value={formData.expiration}
            onChange={(e) =>
              setFormData({ ...formData, expiration: e.target.value })
            }
            style={{ colorScheme: 'dark' }}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Usage Limit
          </label>
          <input
            type="number"
            value={formData.usage_limit}
            onChange={(e) =>
              setFormData({ ...formData, usage_limit: e.target.value })
            }
            min="1"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            placeholder="Maximum number of uses"
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Optional maximum number of times this link can be used
          </p>
        </div>

        {formData.slug && (
          <div className="bg-[#0B0B0B] border border-white/5 rounded-2xl p-4">
            <p className="text-sm font-medium text-gray-300 mb-3">QR Code Preview</p>
            <LinkQr
              url={publicLinkUrl(
                formData.slug,
                apps.find((app) => app.id === formData.app_id)
                  ?.dynamic_link_domain
              )}
            />
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading || !limitCheck.canCreate}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Dynamic Link'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/dynamic-links')}
            className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium px-5 py-3 rounded-xl text-sm transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};


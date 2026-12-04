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
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Dynamic Link</h1>

      {/* Plan Limit Warning */}
      {subscription && !limitCheck.canCreate && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200">
          <p className="text-sm text-red-800">
            <strong>Limit Reached:</strong> {limitMessage}
          </p>
        </div>
      )}

      {subscription && limitCheck.canCreate && limitCheck.maxAllowed !== Infinity && (
        <div className="mb-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Plan Limit:</strong> {limitMessage}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
          <p className="text-xs text-gray-500 mt-1">
            Only lowercase letters, numbers, and hyphens allowed
          </p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target URL *
          </label>
          <input
            type="url"
            value={formData.target_url}
            onChange={(e) =>
              setFormData({ ...formData, target_url: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            placeholder="https://example.com"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            App *
          </label>
          <select
            value={formData.app_id || ''}
            onChange={(e) =>
              setFormData({ ...formData, app_id: parseInt(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            disabled={appsLoading && apps.length === 0}
          >
            <option value="">
              {appsLoading && apps.length === 0 ? 'Loading apps...' : 'Select an app'}
            </option>
            {apps.map((app) => (
              <option key={app.id} value={app.id}>
                {app.name}
              </option>
            ))}
          </select>
          {appsError && apps.length === 0 && (
            <p className="text-xs text-red-600 mt-1">
              Could not load your apps. Refresh the page and try again.
            </p>
          )}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Platform Overrides (JSON)
          </label>
          <textarea
            value={formData.platform_overrides}
            onChange={(e) => {
              setFormData({ ...formData, platform_overrides: e.target.value });
              validateJson(e.target.value);
            }}
            rows={6}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm ${
              jsonError ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder='{"android": {"deep_link": "..."}, "ios": {"deep_link": "..."}}'
          />
          {jsonError && (
            <p className="text-xs text-red-600 mt-1">{jsonError}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Optional JSON object for platform-specific overrides
          </p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expiration
          </label>
          <input
            type="datetime-local"
            value={formData.expiration}
            onChange={(e) =>
              setFormData({ ...formData, expiration: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Usage Limit
          </label>
          <input
            type="number"
            value={formData.usage_limit}
            onChange={(e) =>
              setFormData({ ...formData, usage_limit: e.target.value })
            }
            min="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Maximum number of uses"
          />
          <p className="text-xs text-gray-500 mt-1">
            Optional maximum number of times this link can be used
          </p>
        </div>

        {formData.slug && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">QR code</p>
            <LinkQr
              url={publicLinkUrl(
                formData.slug,
                apps.find((app) => app.id === formData.app_id)
                  ?.dynamic_link_domain
              )}
            />
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading || !limitCheck.canCreate}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Dynamic Link'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/dynamic-links')}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};


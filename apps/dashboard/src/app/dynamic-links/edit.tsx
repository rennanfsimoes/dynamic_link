import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getDynamicLink, updateDynamicLink } from '../../queries/dynamic_link';
import { LinkQr } from './link-qr';
import { publicLinkUrl } from './public-url';

export const EditDynamicLink = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loadLink, { data, loading: loadingLink }] = getDynamicLink();
  const [updateLinkMutation, { loading: updating }] = updateDynamicLink();
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    target_url: '',
    platform_overrides: '',
    expiration: '',
    usage_limit: '',
  });
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadLink({
        variables: { id: parseInt(id) },
      });
    }
  }, [id, loadLink]);

  useEffect(() => {
    if (data?.dynamic_link_by_pk) {
      const link = data.dynamic_link_by_pk;
      setFormData({
        name: link.name,
        slug: link.slug,
        target_url: link.target_url,
        platform_overrides: link.platform_overrides
          ? JSON.stringify(link.platform_overrides, null, 2)
          : '',
        expiration: link.expiration
          ? new Date(link.expiration).toISOString().slice(0, 16)
          : '',
        usage_limit: link.usage_limit ? link.usage_limit.toString() : '',
      });
    }
  }, [data]);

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

    if (!id) {
      return;
    }

    if (!formData.name || !formData.slug || !formData.target_url) {
      toast.error('Name, slug, and target URL are required');
      return;
    }

    // Validate JSON
    if (formData.platform_overrides && !validateJson(formData.platform_overrides)) {
      toast.error('Please fix JSON errors in platform overrides');
      return;
    }

    try {
      await updateLinkMutation({
        variables: {
          id: parseInt(id),
          updates: {
            name: formData.name,
            slug: formData.slug,
            target_url: formData.target_url,
            platform_overrides: formData.platform_overrides
              ? JSON.parse(formData.platform_overrides)
              : null,
            expiration: formData.expiration || null,
            usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
          },
        },
      });
      toast.success('Dynamic link updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update dynamic link');
    }
  };

  if (loadingLink) {
    return <div className="py-24 text-center text-gray-400">Loading dynamic link...</div>;
  }

  if (!data?.dynamic_link_by_pk) {
    return <div className="py-24 text-center text-gray-400">Dynamic link not found</div>;
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Edit Dynamic Link</h1>
        <p className="text-sm text-gray-400 mt-1">Atualize as configurações e regras de redirecionamento</p>
      </div>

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
                data?.dynamic_link_by_pk?.app?.dynamic_link_domain
              )}
            />
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={updating}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
          >
            {updating ? 'Updating...' : 'Update Dynamic Link'}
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



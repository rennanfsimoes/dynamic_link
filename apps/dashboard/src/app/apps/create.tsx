import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUser } from '../../contexts';
import { createApp } from '../../queries/app';
import { assertPortalDomainAvailable } from '../../queries/portal-domain';
import { PortalDomainField, portalDomainValue } from './portal-domain-field';

export const CreateApp = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [createAppMutation, { loading }] = createApp();
  const [assertDomain] = assertPortalDomainAvailable();
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    dynamic_link_domain: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      toast.error('User not found');
      return;
    }

    if (!formData.name || !formData.slug) {
      toast.error('Name and slug are required');
      return;
    }

    const domain = portalDomainValue(formData.dynamic_link_domain);

    try {
      if (domain) {
        await assertDomain({ variables: { domain } });
      }
      const result = await createAppMutation({
        variables: {
          object: {
            name: formData.name,
            slug: formData.slug,
            description: formData.description || null,
            owner_user_id: user.id,
            dynamic_link_domain: domain,
          },
        },
      });

      if (result.data?.insert_app_one) {
        toast.success('App created successfully');
        navigate(`/dashboard/apps/edit/${result.data.insert_app_one.id}`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to create app');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New App</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            App Name *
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

        <div className="mb-6">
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

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create App'}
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
    </div>
  );
};


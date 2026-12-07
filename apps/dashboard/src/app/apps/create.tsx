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
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Create New App</h1>
        <p className="text-sm text-gray-400 mt-1">Cadastre seu aplicativo e configure seus domínios</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            App Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            required
            placeholder="Nome do aplicativo"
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
            placeholder="ex: meu-app"
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Only lowercase letters, numbers, and hyphens allowed
          </p>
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
            placeholder="Breve descrição do aplicativo..."
          />
        </div>

        <PortalDomainField
          value={formData.dynamic_link_domain}
          onChange={(dynamic_link_domain) =>
            setFormData({ ...formData, dynamic_link_domain })
          }
        />

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create App'}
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
    </div>
  );
};


import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  createAppPlatform,
  deleteAppPlatform,
  listAppPlatforms,
  updateAppPlatform,
} from '../../queries/app';

const emptyPlatform = {
  platform: 'android',
  package_name: '',
  android_sha256_cert_fingerprint: '',
  ios_bundle_id: '',
  apple_app_team_id: '',
  android_store_link: '',
  ios_store_link: '',
};

export const AppPlatformForm = ({ appId }: { appId: number }) => {
  const [loadPlatforms, { data, refetch }] = listAppPlatforms();
  const [createPlatformMutation] = createAppPlatform();
  const [updatePlatformMutation] = updateAppPlatform();
  const [deletePlatformMutation] = deleteAppPlatform();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyPlatform);

  const platforms = data?.app_platform || [];

  useEffect(() => {
    loadPlatforms({
      variables: { appId },
    });
  }, [appId, loadPlatforms]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updatePlatformMutation({
          variables: {
            id: editingId,
            updates: formData,
          },
        });
        toast.success('Platform updated successfully');
      } else {
        await createPlatformMutation({
          variables: {
            object: {
              ...formData,
              app_id: appId,
            },
          },
        });
        toast.success('Platform created successfully');
      }
      setEditingId(null);
      setFormData(emptyPlatform);
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save platform');
    }
  };

  const handleEdit = (platform: any) => {
    setEditingId(platform.id);
    setFormData({
      platform: platform.platform,
      package_name: platform.package_name,
      android_sha256_cert_fingerprint:
        platform.android_sha256_cert_fingerprint,
      ios_bundle_id: platform.ios_bundle_id,
      apple_app_team_id: platform.apple_app_team_id,
      android_store_link: platform.android_store_link,
      ios_store_link: platform.ios_store_link,
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this platform?')) {
      return;
    }

    try {
      await deletePlatformMutation({
        variables: { id },
      });
      toast.success('Platform deleted successfully');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete platform');
    }
  };

  return (
    <div className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl space-y-6 text-white">
      <h2 className="text-xl font-bold text-white mb-2">App Platforms</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Platform *
            </label>
            <select
              value={formData.platform}
              onChange={(e) =>
                setFormData({ ...formData, platform: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              required
            >
              <option value="android" className="bg-[#121212] text-white">Android</option>
              <option value="ios" className="bg-[#121212] text-white">iOS</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Package Name / Bundle ID *
            </label>
            <input
              type="text"
              value={formData.package_name}
              onChange={(e) =>
                setFormData({ ...formData, package_name: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-xs"
              required
              placeholder="com.example.app"
            />
          </div>

          {formData.platform === 'android' && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                SHA256 Certificate Fingerprint *
              </label>
              <input
                type="text"
                value={formData.android_sha256_cert_fingerprint}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    android_sha256_cert_fingerprint: e.target.value,
                  })
                }
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-xs"
                required
                placeholder="AA:BB:CC..."
              />
            </div>
          )}

          {formData.platform === 'ios' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  iOS Bundle ID *
                </label>
                <input
                  type="text"
                  value={formData.ios_bundle_id}
                  onChange={(e) =>
                    setFormData({ ...formData, ios_bundle_id: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Apple App Team ID *
                </label>
                <input
                  type="text"
                  value={formData.apple_app_team_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      apple_app_team_id: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-xs"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {formData.platform === 'android'
                ? 'Play Store Link *'
                : 'App Store Link *'}
            </label>
            <input
              type="url"
              value={
                formData.platform === 'android'
                  ? formData.android_store_link
                  : formData.ios_store_link
              }
              onChange={(e) =>
                formData.platform === 'android'
                  ? setFormData({
                      ...formData,
                      android_store_link: e.target.value,
                    })
                  : setFormData({
                      ...formData,
                      ios_store_link: e.target.value,
                    })
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              required
              placeholder="https://play.google.com/..."
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition"
          >
            {editingId ? 'Update Platform' : 'Add Platform'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormData(emptyPlatform);
              }}
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {platforms.length > 0 && (
        <div className="mt-8 pt-6 border-t border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">
            Existing Platforms
          </h3>
          <div className="space-y-3">
            {platforms.map((platform) => (
              <div
                key={platform.id}
                className="flex justify-between items-center p-4 bg-white/5 border border-white/5 rounded-2xl"
              >
                <div>
                  <span className="font-bold uppercase text-blue-400">{platform.platform}</span>
                  <span className="text-sm text-gray-300 ml-2 font-mono">
                    {platform.package_name}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(platform)}
                    className="text-blue-400 hover:text-blue-300 text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(platform.id)}
                    className="text-red-400 hover:text-red-300 text-xs font-medium px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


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
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">App Platforms</h2>

      <form onSubmit={handleSubmit} className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Platform *
            </label>
            <select
              value={formData.platform}
              onChange={(e) =>
                setFormData({ ...formData, platform: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="android">Android</option>
              <option value="ios">iOS</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Package Name / Bundle ID *
            </label>
            <input
              type="text"
              value={formData.package_name}
              onChange={(e) =>
                setFormData({ ...formData, package_name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {formData.platform === 'android' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          )}

          {formData.platform === 'ios' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  iOS Bundle ID *
                </label>
                <input
                  type="text"
                  value={formData.ios_bundle_id}
                  onChange={(e) =>
                    setFormData({ ...formData, ios_bundle_id: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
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
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {platforms.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Existing Platforms
          </h3>
          <div className="space-y-2">
            {platforms.map((platform) => (
              <div
                key={platform.id}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <span className="font-medium capitalize">{platform.platform}</span>
                  <span className="text-sm text-gray-600 ml-2">
                    - {platform.package_name}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(platform)}
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(platform.id)}
                    className="text-red-600 hover:text-red-700 text-sm"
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
}


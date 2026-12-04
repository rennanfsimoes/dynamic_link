import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UserWithProfile, useUserManagement } from '../../contexts';
import { UserProfile } from '../../models';
import { updateUserProfile } from '../../queries/user_profile';
import { Loading } from '../loading';
export const UserEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { users } = useUserManagement();
  const [user, setUser] = useState<UserWithProfile | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [updateUserProfileMutation] = updateUserProfile();

  useEffect(() => {
    if (id && users.length > 0) {
      const foundUser = users.find((u) => u.id === id);
      if (foundUser) {
        setUser(foundUser);
        const userProfile = foundUser.user_profile;
        if (userProfile) {
          setProfile(userProfile);
        }
      }
      setLoading(false);
    }
  }, [id, users]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    try {
      await updateUserProfileMutation({
        variables: {
          id: profile.id,
          _set: {
            name: profile.name,
            date_of_birth: profile.date_of_birth,
            picture: profile.picture,
          },
        },
      });
      navigate('/dashboard/users');
    } catch (error) {
      console.error('Error updating user profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!profile) return;
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  if (loading) {
    return <Loading title="Carregando usuário" />;
  }

  if (!user || !profile) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Usuário não encontrado</h1>
        <button
          onClick={() => navigate('/dashboard/users')}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Voltar para Lista
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Editar Usuário</h1>
        <button
          onClick={() => navigate('/dashboard/users')}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Voltar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="max-w-md">
        <div className="mb-4">
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Nome
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={profile.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="mb-4">
          <label
            htmlFor="date_of_birth"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Data de Nascimento
          </label>
          <input
            type="date"
            id="date_of_birth"
            name="date_of_birth"
            value={profile.date_of_birth}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email do Usuário
          </label>
          <input
            type="text"
            value={user.email}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ID do Usuário
          </label>
          <input
            type="text"
            value={user.id}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Criado em
          </label>
          <input
            type="text"
            value={new Date(user.created_at).toLocaleString('pt-BR')}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </form>
    </div>
  );
};

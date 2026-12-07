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
      <div className="py-24 text-center space-y-4 text-white">
        <h1 className="text-2xl font-bold">Usuário não encontrado</h1>
        <button
          onClick={() => navigate('/dashboard/users')}
          className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-4 py-2 rounded-xl text-sm transition"
        >
          Voltar para Lista
        </button>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto space-y-8 text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Editar Usuário</h1>
          <p className="text-sm text-gray-400 mt-1">Atualize os dados e perfil do usuário</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/users')}
          className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-4 py-2 rounded-xl text-sm transition"
        >
          Voltar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl bg-[#121212] border border-white/10 p-8 shadow-2xl space-y-6">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            Nome
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={profile.name}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            required
          />
        </div>

        <div>
          <label
            htmlFor="date_of_birth"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            Data de Nascimento
          </label>
          <input
            type="date"
            id="date_of_birth"
            name="date_of_birth"
            value={profile.date_of_birth}
            onChange={handleChange}
            style={{ colorScheme: 'dark' }}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Email do Usuário
          </label>
          <input
            type="text"
            value={user.email}
            disabled
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 opacity-75 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            ID do Usuário
          </label>
          <input
            type="text"
            value={user.id}
            disabled
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 opacity-75 cursor-not-allowed font-mono text-xs"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Criado em
          </label>
          <input
            type="text"
            value={new Date(user.created_at).toLocaleString('pt-BR')}
            disabled
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 opacity-75 cursor-not-allowed"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium px-5 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
        >
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </form>
    </div>
  );
};

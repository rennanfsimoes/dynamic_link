import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth, useUser } from '../contexts';
import {
  syncUserAccountToFirestore,
  syncUserProfileToFirestore,
} from '../contexts/firestoreError';
import { createUser, createUserProfile, updateUserProfile } from '../queries';
import {
  MIN_AGE,
  isAtLeastAge,
  isValidName,
  latestBirthDateForAge,
} from '../utils/form-validation';
import { User as UserIcon, Calendar, Save, Mail, ShieldCheck, Globe } from 'lucide-react';

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const first_name = parts[0] ?? '';
  const last_name = parts.slice(1).join(' ') || first_name;
  return { first_name, last_name };
}

export function ProfilePage() {
  const { user } = useAuth();
  const { profile, data, setData } = useUser();
  const [createUserMutation] = createUser();
  const [createProfileMutation] = createUserProfile();
  const [updateProfileMutation] = updateUserProfile();

  const [form, setForm] = useState({
    name: profile?.name || user?.displayName || '',
    date_of_birth: profile?.date_of_birth ?? '',
    picture: profile?.picture || user?.photoURL || null,
  });
  const [errors, setErrors] = useState<{ name?: string; date_of_birth?: string }>(
    {}
  );

  useEffect(() => {
    if (profile && user && profile.user_id === user.uid) {
      const dob = profile.date_of_birth ? new Date(profile.date_of_birth) : null;
      setForm({
        name: profile.name || user.displayName || '',
        date_of_birth: dob && !isNaN(dob.getTime()) ? `${dob.getUTCFullYear()}-${String(
          dob.getUTCMonth() + 1
        ).padStart(2, '0')}-${String(dob.getUTCDate()).padStart(2, '0')}` : '',
        picture: profile.picture || user.photoURL || '',
      });
    } else if (user && !form.name) {
      setForm((prev) => ({
        ...prev,
        name: user.displayName || '',
        picture: user.photoURL || '',
      }));
    }
  }, [profile, user]);

  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name as keyof typeof errors]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const validateProfile = () => {
    const nextErrors: { name?: string; date_of_birth?: string } = {};
    if (!isValidName(form.name)) {
      nextErrors.name = 'Informe um nome válido.';
    }
    if (!form.date_of_birth) {
      nextErrors.date_of_birth = 'Informe a data de nascimento.';
    } else if (!isAtLeastAge(form.date_of_birth, MIN_AGE)) {
      nextErrors.date_of_birth = 'É necessário ter pelo menos 18 anos.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateProfile();
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.date_of_birth) return;

    const name = form.name.trim().replace(/\s+/g, ' ');

    try {
      if (!data) {
        throw new Error('Dados do usuário ainda não foram carregados');
      }

      const { first_name, last_name } = splitName(name);
      const preferred_locale = navigator.language || 'pt-BR';

      let account = data;
      if (!data.hasAccount) {
        const created = await createUserMutation({
          variables: {
            id: user?.uid || '',
            email: user?.email ?? '',
            first_name,
            last_name,
            preferred_locale,
          },
        });
        const newUser = created.data?.insert_user_one;
        if (!newUser) {
          throw new Error('Não foi possível criar o usuário');
        }
        account = { ...data, user: newUser, hasAccount: true };
        setData(account);
      }

      await syncUserAccountToFirestore({
        id: account.user.id,
        email: account.user.email || user?.email || '',
        firstName: first_name,
        lastName: last_name,
        preferredLocale: preferred_locale,
      });

      if (!profile) {
        const result = await createProfileMutation({
          variables: { ...form, name, user_id: account.user.id },
        });

        if (result.data?.insert_user_profile_one) {
          setData({
            ...account,
            hasAccount: true,
            profile: result.data.insert_user_profile_one,
          });
        }
      } else {
        // Update existing profile
        const result = await updateProfileMutation({
          variables: { id: profile.id, _set: { ...form, name } },
        });

        if (result.data?.update_user_profile_by_pk && data) {
          setData({
            ...data,
            profile: result.data.update_user_profile_by_pk,
          });
        }
      }

      await syncUserProfileToFirestore({
        userId: account.user.id,
        name,
        dateOfBirth: form.date_of_birth,
        picture: form.picture,
      });

      navigate('/dashboard');
      toast.success('Perfil salvo com sucesso!');
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Ocorreu um erro';
      toast.error(errorMessage);
    }
  };

  const googleProviderData = user?.providerData?.find(
    (p) => p.providerId === 'google.com'
  );

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full bg-[#121212] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden space-y-8">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Google Account Integration Card */}
        {user && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5">
            {form.picture ? (
              <img
                src={form.picture}
                alt={form.name || 'Avatar'}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-500/50 shadow-md"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-2xl">
                {(form.name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-1.5 text-center sm:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h3 className="text-lg font-bold text-white">{form.name || 'Conta Google'}</h3>
                {user.emailVerified && (
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium">
                    <ShieldCheck size={12} /> Verificado
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail size={14} className="text-gray-500" /> {user.email}
              </p>
              {googleProviderData && (
                <p className="text-xs text-blue-400 flex items-center justify-center sm:justify-start gap-1 pt-1">
                  <Globe size={12} /> Conectado via Google Workspace / OAuth
                </p>
              )}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Detalhes do Perfil</h2>
          <p className="text-sm text-gray-400 mt-1">Confirme ou atualize suas informações adicionais</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              Nome Completo
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <UserIcon size={18} />
              </span>
              <input
                type="text"
                name="name"
                placeholder="Seu nome completo"
                value={form.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                  errors.name ? 'border-red-500' : 'border-white/10'
                }`}
              />
            </div>
            {errors.name && <p className="text-sm text-red-400">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              Data de Nascimento
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <Calendar size={18} />
              </span>
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                max={latestBirthDateForAge(MIN_AGE)}
                onChange={handleChange}
                style={{ colorScheme: 'dark' }}
                aria-invalid={Boolean(errors.date_of_birth)}
                className={`w-full pl-10 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                  errors.date_of_birth ? 'border-red-500' : 'border-white/10'
                }`}
              />
            </div>
            {errors.date_of_birth && (
              <p className="text-sm text-red-400">{errors.date_of_birth}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium p-3 rounded-xl shadow-lg shadow-blue-500/25 transition"
          >
            <Save size={18} /> Salvar Perfil
          </button>
        </form>
      </div>
    </div>
  );
}

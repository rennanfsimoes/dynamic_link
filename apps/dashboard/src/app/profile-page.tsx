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
    name: profile?.name ?? '',
    date_of_birth: profile?.date_of_birth ?? '',
    picture: profile?.picture ?? null,
  });
  const [errors, setErrors] = useState<{ name?: string; date_of_birth?: string }>(
    {}
  );

  useEffect(() => {
    if (profile && user && profile.user_id === user.uid) {
      const dob = new Date(profile.date_of_birth);
      setForm({
        name: profile.name,
        date_of_birth: `${dob.getUTCFullYear()}-${String(
          dob.getUTCMonth() + 1
        ).padStart(2, '0')}-${String(dob.getUTCDate()).padStart(2, '0')}`,
        picture: profile.picture ?? '',
      });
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
      toast.success('Profile saved successfully!');
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'An error occurred';
      toast.error(errorMessage);
    }
  };

  return (
    <div className="flex items-center justify-center w-full">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl shadow-md w-96 space-y-4"
      >
        <h2 className="text-xl font-semibold">Complete your profile</h2>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={form.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            className={`w-full p-2 border rounded-md ${
              errors.name ? 'border-red-500' : ''
            }`}
          />
          {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Date of Birth
          </label>
          <input
            type="date"
            name="date_of_birth"
            value={form.date_of_birth}
            max={latestBirthDateForAge(MIN_AGE)}
            onChange={handleChange}
            aria-invalid={Boolean(errors.date_of_birth)}
            className={`w-full p-2 border rounded-md ${
              errors.date_of_birth ? 'border-red-500' : ''
            }`}
          />
          {errors.date_of_birth && (
            <p className="text-sm text-red-600">{errors.date_of_birth}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700"
        >
          Save Profile
        </button>
      </form>
    </div>
  );
}

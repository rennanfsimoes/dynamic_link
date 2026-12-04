import { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts';
import { isValidEmail, isValidPassword } from '../utils/form-validation';
import { Loading } from './loading';

type FieldErrors = {
  email?: string;
  password?: string;
};

function validateCredentials(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!isValidEmail(email)) {
    errors.email = 'Informe um e-mail válido.';
  }
  if (!isValidPassword(password)) {
    errors.password = 'A senha precisa ter no mínimo 6 caracteres.';
  }
  return errors;
}

export const LoginPage = () => {
  const { signInWithGoogle, login, register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      toast.success('Autenticado com Google!');
    } catch (e: unknown) {
      const message =
        e instanceof Error
          ? e.message
          : 'Não foi possível entrar com Google.';
      toast.error(message);
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    const nextErrors = validateCredentials(email, password);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      toast.success('Logged in successfully!');
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Não foi possível entrar.';
      toast.error(message);
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    const nextErrors = validateCredentials(email, password);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setLoading(true);
    try {
      await register(email.trim(), password);
      toast.success('Account created successfully!');
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : 'Não foi possível criar a conta.';
      toast.error(message);
    }
    setLoading(false);
  };

  if (loading) return <Loading title="Autenticando..." />;

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1E1E1E]/80 backdrop-blur-md p-6 shadow-2xl space-y-5">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Acessar Dynamic Link
          </h1>
          <p className="text-sm text-zinc-400">
            Entre com sua conta Google para gerenciar links e apps.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-2.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-medium px-4 py-2.5 text-sm transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81"
            />
          </svg>
          Entrar com Google
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-white/10" />
          <span className="mx-3 text-xs uppercase tracking-wider text-zinc-500">
            ou e-mail
          </span>
          <div className="flex-grow border-t border-white/10" />
        </div>

        <div className="space-y-3">
          <div className="flex flex-col gap-1">
            <input
              type="email"
              placeholder="E-mail"
              className={`w-full rounded-lg border bg-[#0B0B0B]/80 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] ${
                errors.email ? 'border-red-500' : 'border-white/10'
              }`}
              value={email}
              aria-invalid={Boolean(errors.email)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((current) => ({ ...current, email: undefined }));
                }
              }}
            />
            {errors.email && (
              <p className="text-xs text-red-400">{errors.email}</p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <input
              type="password"
              placeholder="Senha"
              className={`w-full rounded-lg border bg-[#0B0B0B]/80 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] ${
                errors.password ? 'border-red-500' : 'border-white/10'
              }`}
              value={password}
              aria-invalid={Boolean(errors.password)}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) {
                  setErrors((current) => ({ ...current, password: undefined }));
                }
              }}
            />
            {errors.password && (
              <p className="text-xs text-red-400">{errors.password}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              className="rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white px-3 py-2 text-sm font-medium transition cursor-pointer"
              onClick={handleLogin}
            >
              Entrar
            </button>
            <button
              type="button"
              className="rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white px-3 py-2 text-sm font-medium transition cursor-pointer"
              onClick={handleRegister}
            >
              Criar conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

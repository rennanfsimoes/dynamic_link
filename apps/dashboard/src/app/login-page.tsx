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
  const { login, register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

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
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <h1 className="text-2xl font-bold">Login / Register</h1>
      <div className="flex flex-col gap-1 w-72">
        <input
          type="email"
          placeholder="Email"
          className={`border p-2 rounded ${errors.email ? 'border-red-500' : ''}`}
          value={email}
          aria-invalid={Boolean(errors.email)}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
          }}
        />
        {errors.email && (
          <p className="text-sm text-red-600">{errors.email}</p>
        )}
      </div>
      <div className="flex flex-col gap-1 w-72">
        <input
          type="password"
          placeholder="Password"
          className={`border p-2 rounded ${errors.password ? 'border-red-500' : ''}`}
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
          <p className="text-sm text-red-600">{errors.password}</p>
        )}
      </div>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={handleLogin}
      >
        Login
      </button>
      <button
        className="bg-green-500 text-white px-4 py-2 rounded"
        onClick={handleRegister}
      >
        Register
      </button>
    </div>
  );
};

import { toast } from 'react-toastify';
import { useAuth, useUser } from '../contexts';

export const Dashboard = () => {
  const { logout } = useAuth();
  const { profile } = useUser();
  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full">
      <h1 className="text-2xl font-bold">Welcome, {profile?.name}</h1>
      <button
        className="bg-red-500 text-white px-4 py-2 rounded"
        onClick={() => {
          logout();
          toast.info('Logged out');
        }}
      >
        Logout
      </button>
    </div>
  );
};

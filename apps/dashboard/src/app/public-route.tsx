import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts';

export function PublicRoute() {
  const { user: firebaseUser } = useAuth();

  return !firebaseUser ? <Outlet /> : <Navigate to="/dashboard" replace />;
}

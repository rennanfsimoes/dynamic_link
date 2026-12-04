import { useEffect } from 'react';
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { UserData, useUser } from '../contexts/UserContext';
import { afterSignupDashboard, getUserCompleteData } from '../queries';
import { Loading } from './loading';

export function PrivateRoute() {
  const { user: userFirebase, refreshToken, logout } = useAuth();
  const { data: userData, setData } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [
    loadUserCompleteDataQuery,
    { data: userCompleteData, loading: userCompleteDataLoading },
  ] = getUserCompleteData();
  const [afterSignupDashboardMutation] = afterSignupDashboard();

  useEffect(() => {
    if (userFirebase && !userCompleteData) {
      const { uid } = userFirebase;
      const loadUserData = async () => {
        await loadUserCompleteDataQuery({
          variables: { id: uid },
        });
      };
      loadUserData();
    }
  }, [userFirebase, userCompleteData, loadUserCompleteDataQuery]);

  useEffect(() => {
    if (userFirebase && userCompleteData) {
      // Reset navigation flag when user changes
      const { uid, email } = userFirebase;

      const loadUserData = async () => {
        try {
          const user = userCompleteData.user_by_pk;
          const profileData = userCompleteData.user_profile?.[0] || null;
          const subscriptionData = userCompleteData.subscription?.[0] || null;
          const role = userCompleteData.getRoles?.role;

          if (user && role && !['system-admin', 'user'].includes(role)) {
            console.error('User exists, but has no valid role!!!', {
              user,
              role,
            });
            toast.error('Usuário não tem acesso a esta aplicação!');
            await logout();
            navigate('/');
          }

          if (!user && role && role !== 'user') {
            console.error('After user signup? User has no valid role!!!', {
              user,
              role,
            });
            toast.error(
              'Usuário não tem acesso a esta aplicação! Entre em contato com o suporte.'
            );
            await logout();
            navigate('/');
          }

          if (!user) {
            if (userData?.user.id === uid) return;
            try {
              const result = await afterSignupDashboardMutation();
              if (result.data?.afterSignupDashboard?.success) {
                await refreshToken();
              }
            } catch (error) {
              console.error('Error preparing signup claims', error);
            }
            setData({
              user: {
                id: uid,
                email: email ?? '',
                created_at: '',
                updated_at: '',
              },
              profile: null,
              role: 'user',
              subscription: null,
              hasActivePlan: false,
              hasAccount: false,
            });
          } else {
            const isActive =
              subscriptionData &&
              ['active', 'trialing'].includes(subscriptionData.status) &&
              new Date(subscriptionData.current_period_end) > new Date();

            const userData: UserData = {
              user,
              profile: profileData,
              role: role ?? 'user',
              subscription: subscriptionData,
              hasActivePlan: isActive || false,
              hasAccount: true,
            };

            setData(userData);
          }
        } catch (error) {
          console.error('Error loading user data', {
            userFirebase,
            error,
          });
        }
      };

      loadUserData();
    }
  }, [
    userCompleteData,
    userFirebase,
    userData,
    afterSignupDashboardMutation,
    refreshToken,
    setData,
    logout,
    navigate,
  ]);

  // Handle profile navigation
  useEffect(() => {
    if (userData && !userData.profile && userFirebase) {
      const subscribeTo = params.get('subscribeTo');
      navigate(
        `/dashboard/complete-profile${
          subscribeTo ? `?subscribeTo=${subscribeTo}` : ''
        }`
      );
    }
  }, [userData, userFirebase, navigate, params]);

  // Handle subscription-based redirects
  useEffect(() => {
    if (
      userData &&
      userData.role &&
      userData.profile &&
      userFirebase &&
      location
    ) {
      const currentPath = location.pathname;
      
      // Protected routes that require active subscription
      const protectedRoutes = ['/dashboard/apps', '/dashboard/dynamic-links'];
      const isProtectedRoute = protectedRoutes.some((route) =>
        currentPath.startsWith(route)
      );
      
      // Allow access to subscription pages and subscription-required page
      const allowedWithoutSubscription = [
        '/dashboard/subscription',
        '/dashboard/subscription-required',
        '/dashboard/profile',
        '/dashboard/billing',
      ];
      const isAllowedRoute = allowedWithoutSubscription.some((route) =>
        currentPath.startsWith(route)
      );

      // If user doesn't have an active subscription and tries to access protected routes
      if (!userData.hasActivePlan && isProtectedRoute) {
        navigate('/dashboard/subscription-required');
        return;
      }

      // If user has an active subscription and is on subscription-required page, redirect to dashboard
      if (
        userData.hasActivePlan &&
        currentPath === '/dashboard/subscription-required'
      ) {
        navigate('/dashboard');
        return;
      }

      // If user doesn't have an active plan and is not on allowed pages, redirect to subscription
      if (
        !userData.hasActivePlan &&
        !isAllowedRoute &&
        !isProtectedRoute &&
        currentPath !== '/dashboard'
      ) {
        navigate('/dashboard/subscription');
      }

      // If user has an active plan and is on subscription pages (except success/cancel), redirect to dashboard
      if (
        userData.hasActivePlan &&
        currentPath === '/dashboard/subscription' &&
        !currentPath.includes('/success') &&
        !currentPath.includes('/cancel')
      ) {
        navigate('/dashboard');
      }
    }
  }, [userData, userFirebase, location, navigate]);

  if (!userFirebase) {
    return <Navigate to="/login" replace />;
  }

  if (userCompleteDataLoading || !userData) {
    return <Loading title="Carregando dados do usuário" />;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full">
      <Outlet />
    </div>
  );
}

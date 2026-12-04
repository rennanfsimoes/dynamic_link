import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
  UserCredential,
} from 'firebase/auth';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Loading } from '../app/loading';
import { auth } from './firebase';

const AuthContext = createContext<{
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<UserCredential | null>;
  register: (email: string, password: string) => Promise<UserCredential | null>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
}>({
  user: null,
  token: null,
  login: () => Promise.resolve(null),
  register: () => Promise.resolve(null),
  logout: () => Promise.resolve(),
  refreshToken: () => Promise.resolve(null),
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<
    | {
        user: User | null;
        token: string | null;
      }
    | undefined
  >();
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshToken = useCallback(async (): Promise<string | null> => {
    const current = auth.currentUser;
    if (!current) {
      return null;
    }
    try {
      const newToken = await current.getIdToken(true);
      setAuthState((prev) =>
        prev?.user?.uid === current.uid && prev.token === newToken
          ? prev
          : { user: current, token: newToken }
      );
      return newToken;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
      if (firebaseUser) {
        const tokenResult = await firebaseUser.getIdTokenResult();
        if (!active) return;
        const delay =
          new Date(tokenResult.expirationTime).getTime() - Date.now();
        refreshTimer.current = setTimeout(() => {
          void refreshToken();
        }, Math.max(delay, 0));
        setAuthState((prev) =>
          prev?.user?.uid === firebaseUser.uid &&
          prev.token === tokenResult.token
            ? prev
            : { user: firebaseUser, token: tokenResult.token }
        );
      } else {
        setAuthState((prev) =>
          prev && prev.user === null && prev.token === null
            ? prev
            : { user: null, token: null }
        );
      }
    });
    return () => {
      active = false;
      unsubscribe();
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    };
  }, [refreshToken]);

  const login = useCallback(
    (email: string, password: string) =>
      signInWithEmailAndPassword(auth, email, password),
    []
  );
  const register = useCallback(
    (email: string, password: string) =>
      createUserWithEmailAndPassword(auth, email, password),
    []
  );
  const logout = useCallback(async () => {
    await signOut(auth);
    setAuthState({ user: null, token: null });
  }, []);
  if (!authState) return <Loading title="Iniciando aplicação" />;

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        login,
        register,
        logout,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

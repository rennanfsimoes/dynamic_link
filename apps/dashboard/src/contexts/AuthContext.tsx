import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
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
  useMemo,
  useRef,
  useState,
} from 'react';
import { Loading } from '../app/loading';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';

const MOCK_AUTH_STORAGE_KEY = 'dynamic_link_mock_auth_user';
const MOCK_USERS_STORAGE_KEY = 'dynamic_link_mock_auth_users';

type StoredMockUser = {
  uid: string;
  email: string;
  password: string;
};

function makeMockUser(uid: string, email: string): User {
  return {
    uid,
    email,
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    refreshToken: `mock-refresh-${uid}`,
    tenantId: null,
    displayName: null,
    phoneNumber: null,
    photoURL: null,
    providerId: 'password',
    delete: async () => undefined,
    getIdToken: async () => `mock:${uid}:${email}`,
    getIdTokenResult: async () => ({
      token: `mock:${uid}:${email}`,
      expirationTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      authTime: new Date().toISOString(),
      issuedAtTime: new Date().toISOString(),
      signInProvider: 'password',
      signInSecondFactor: null,
      claims: {},
    }),
    reload: async () => undefined,
    toJSON: () => ({ uid, email }),
  } as unknown as User;
}

function loadStoredMockUsers(): Record<string, StoredMockUser> {
  try {
    const raw = localStorage.getItem(MOCK_USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredMockUsers(users: Record<string, StoredMockUser>) {
  try {
    localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

function formatFirebaseAuthError(error: unknown): Error {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    (error as { code?: string }).code === 'auth/operation-not-allowed'
  ) {
    return new Error(
      'Login por e-mail/senha não está habilitado no Console do Firebase. Use "Entrar com Google" ou habilite Email/Password em Authentication > Sign-in method.'
    );
  }
  return error instanceof Error
    ? error
    : new Error('Falha na autenticação.');
}

const AuthContext = createContext<{
  user: User | null;
  token: string | null;
  authReady: boolean;
  signInWithGoogle: () => Promise<UserCredential | null>;
  login: (email: string, password: string) => Promise<UserCredential | null>;
  register: (email: string, password: string) => Promise<UserCredential | null>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
}>({
  user: null,
  token: null,
  authReady: false,
  signInWithGoogle: () => Promise.resolve(null),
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
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    userRef.current = authState?.user ?? null;
  }, [authState?.user]);

  const refreshToken = useCallback(async (): Promise<string | null> => {
    if (!isFirebaseConfigured || !auth) {
      const current = userRef.current;
      return current ? `mock:${current.uid}:${current.email ?? ''}` : null;
    }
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
    if (!isFirebaseConfigured || !auth) {
      try {
        const raw = localStorage.getItem(MOCK_AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { uid: string; email: string };
          const mockUser = makeMockUser(parsed.uid, parsed.email);
          setAuthState({
            user: mockUser,
            token: `mock:${parsed.uid}:${parsed.email}`,
          });
          return;
        }
      } catch {
        // ignore storage errors
      }
      setAuthState({ user: null, token: null });
      return;
    }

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

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase Auth não configurado.');
    }
    return signInWithPopup(auth, googleProvider);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      const normalized = email.trim().toLowerCase();
      const users = loadStoredMockUsers();
      const existing = users[normalized];
      if (!existing) {
        throw new Error('Usuário não encontrado. Crie uma conta em Register.');
      }
      if (existing.password !== password) {
        throw new Error('Senha inválida.');
      }
      const mockUser = makeMockUser(existing.uid, normalized);
      const token = `mock:${existing.uid}:${normalized}`;
      localStorage.setItem(
        MOCK_AUTH_STORAGE_KEY,
        JSON.stringify({ uid: existing.uid, email: normalized })
      );
      setAuthState({ user: mockUser, token });
      return { user: mockUser } as UserCredential;
    }
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw formatFirebaseAuthError(error);
    }
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      const normalized = email.trim().toLowerCase();
      const users = loadStoredMockUsers();
      if (users[normalized]) {
        throw new Error('Este e-mail já está cadastrado.');
      }
      const uid = `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      users[normalized] = { uid, email: normalized, password };
      saveStoredMockUsers(users);
      const mockUser = makeMockUser(uid, normalized);
      const token = `mock:${uid}:${normalized}`;
      localStorage.setItem(
        MOCK_AUTH_STORAGE_KEY,
        JSON.stringify({ uid, email: normalized })
      );
      setAuthState({ user: mockUser, token });
      return { user: mockUser } as UserCredential;
    }
    try {
      return await createUserWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw formatFirebaseAuthError(error);
    }
  }, []);

  const logout = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      localStorage.removeItem(MOCK_AUTH_STORAGE_KEY);
      setAuthState({ user: null, token: null });
      return;
    }
    await signOut(auth);
    setAuthState({ user: null, token: null });
  }, []);

  const value = useMemo(
    () => ({
      user: authState?.user ?? null,
      token: authState?.token ?? null,
      authReady: true,
      signInWithGoogle,
      login,
      register,
      logout,
      refreshToken,
    }),
    [authState, signInWithGoogle, login, register, logout, refreshToken]
  );

  if (!authState) return <Loading title="Iniciando aplicação" />;

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};

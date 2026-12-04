import { ReactNode, createContext, useContext, useMemo, useState } from 'react';
import { SystemRole, User, Subscription, UserProfile } from '../models';

export type UserData = {
  user: User;
  role: SystemRole;
  profile: UserProfile | null;
  subscription: Subscription | null;
  hasActivePlan: boolean;
  hasAccount: boolean;
};

const UserContext = createContext<
  | {
      data: UserData | null;
      setData: (data: UserData | null) => void;
      user: User | null;
      role: SystemRole | null;
      profile: UserProfile | null;
      subscription: Subscription | null;
      hasActivePlan: boolean;
    }
  | undefined
>(undefined);

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<UserData | null>(null);

  const value = useMemo(
    () => ({
      data,
      setData,
      user: data?.user || null,
      role: data?.role || null,
      profile: data?.profile || null,
      subscription: data?.subscription || null,
      hasActivePlan: data?.hasActivePlan || false,
    }),
    [data]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

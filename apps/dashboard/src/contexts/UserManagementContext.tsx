import React, { createContext, useContext, useMemo, useState } from 'react';
import { User, UserProfile } from '../models';

interface PaginationState {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  totalPages: number;
}

export type UserWithProfile = User & {
  user_profile: UserProfile;
};

interface UserManagementContextType {
  users: UserWithProfile[];
  setUsers: (users: UserWithProfile[]) => void;
  pagination: PaginationState | null;
  setPagination: (pagination: PaginationState | null) => void;
}

const UserManagementContext = createContext<
  UserManagementContextType | undefined
>(undefined);

export const UserManagementProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [users, setUsers] = useState<UserWithProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationState | null>(null);

  const value = useMemo(
    () => ({
      users,
      setUsers,
      pagination,
      setPagination,
    }),
    [users, pagination]
  );

  return (
    <UserManagementContext.Provider value={value}>
      {children}
    </UserManagementContext.Provider>
  );
};

export function useUserManagement() {
  const context = useContext(UserManagementContext);
  if (!context) {
    throw new Error(
      'useUserManagement must be used within a UserManagementProvider'
    );
  }
  return context;
}

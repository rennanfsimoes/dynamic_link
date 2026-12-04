import React, { createContext, useContext, useState } from 'react';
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

  return (
    <UserManagementContext.Provider
      value={{
        users,
        setUsers,
        pagination,
        setPagination,
      }}
    >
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

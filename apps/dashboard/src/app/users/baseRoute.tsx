import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useUserManagement } from '../../contexts';
import { loadUsersPaginated } from '../../queries';
import { Loading } from '../loading';

const PAGE_SIZE = 10;

export function UserBaseRoute() {
  const { setUsers, setPagination } = useUserManagement();
  const [currentPage, setCurrentPage] = useState(1);

  const [
    loadUsersPaginatedQuery,
    {
      data: usersPaginatedData,
      loading: usersPaginatedLoading,
      called: usersPaginatedCalled,
    },
  ] = loadUsersPaginated();

  // Handle page changes
  useEffect(() => {
    const handlePageChange = (event: CustomEvent) => {
      const { page } = event.detail;
      setCurrentPage(page);
    };

    window.addEventListener(
      'users-page-change',
      handlePageChange as EventListener
    );
    return () => {
      window.removeEventListener(
        'users-page-change',
        handlePageChange as EventListener
      );
    };
  }, []);

  // Load data
  useEffect(() => {
    if (!usersPaginatedCalled) {
      const loadData = async () => {
        await loadUsersPaginatedQuery({
          variables: {
            limit: PAGE_SIZE,
            offset: (currentPage - 1) * PAGE_SIZE,
          },
        });
      };

      loadData();
    }
  }, [loadUsersPaginatedQuery, usersPaginatedCalled, currentPage]);

  // Handle data updates
  useEffect(() => {
    if (usersPaginatedData) {
      setUsers(usersPaginatedData.user);

      const totalCount = usersPaginatedData.user_aggregate.aggregate.count;
      const totalPages = Math.ceil(totalCount / PAGE_SIZE);

      setPagination({
        currentPage,
        totalCount,
        pageSize: PAGE_SIZE,
        totalPages,
      });
    }
  }, [usersPaginatedData, setUsers, setPagination, currentPage]);

  // Reload data when page changes
  useEffect(() => {
    if (usersPaginatedCalled) {
      const loadData = async () => {
        await loadUsersPaginatedQuery({
          variables: {
            limit: PAGE_SIZE,
            offset: (currentPage - 1) * PAGE_SIZE,
          },
        });
      };

      loadData();
    }
  }, [currentPage, loadUsersPaginatedQuery, usersPaginatedCalled]);

  if (usersPaginatedLoading) {
    return <Loading title="Carregando usuários" />;
  }

  return <Outlet />;
}

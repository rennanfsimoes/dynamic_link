import { Link } from 'react-router-dom';
import { UserWithProfile, useUserManagement } from '../../contexts';
import { PaginationControls } from '../pagination-controls';

export const UsersList = () => {
  const { users, pagination } = useUserManagement();

  const handlePageChange = (page: number) => {
    // This will be handled by the parent component that manages the query
    window.dispatchEvent(
      new CustomEvent('users-page-change', { detail: { page } })
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Usuários</h1>
      </div>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-2 border">Nome</th>
            <th className="p-2 border">Email</th>
            <th className="p-2 border">Data de Nascimento</th>
            <th className="p-2 border">Criado em</th>
            <th className="p-2 border">Ações</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user: UserWithProfile) => {
            const profile = user.user_profile;
            return (
              <tr key={user.id}>
                <td className="p-2 border">{profile?.name || 'Sem nome'}</td>
                <td className="p-2 border">{user.email}</td>
                <td className="p-2 border">
                  {profile?.date_of_birth
                    ? formatDate(profile.date_of_birth)
                    : 'Não informado'}
                </td>
                <td className="p-2 border">{formatDate(user.created_at)}</td>
                <td className="p-2 flex flex-row border gap-2">
                  <Link
                    to={`edit/${user.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Show pagination controls */}
      {pagination && (
        <PaginationControls
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

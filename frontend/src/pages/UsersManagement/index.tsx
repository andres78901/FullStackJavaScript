import { useUsersManagement } from './useUsersManagement';
import UsersManagementView from './UsersManagementView';

function UsersManagement() {
  const usersManagementLogic = useUsersManagement();

  return <UsersManagementView {...usersManagementLogic} />;
}

export default UsersManagement;

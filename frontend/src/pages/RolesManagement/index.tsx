import { useRolesManagement } from './useRolesManagement';
import RolesManagementView from './RolesManagementView';

function RolesManagement() {
  const rolesManagementLogic = useRolesManagement();

  return <RolesManagementView {...rolesManagementLogic} />;
}

export default RolesManagement;

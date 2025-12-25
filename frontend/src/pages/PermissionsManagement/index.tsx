import { usePermissionsManagement } from './usePermissionsManagement';
import PermissionsManagementView from './PermissionsManagementView';

function PermissionsManagement() {
  const permissionsManagementLogic = usePermissionsManagement();

  return <PermissionsManagementView {...permissionsManagementLogic} />;
}

export default PermissionsManagement;

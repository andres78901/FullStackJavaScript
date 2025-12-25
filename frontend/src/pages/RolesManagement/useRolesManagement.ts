import { useState, useEffect, useCallback } from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { roleService, Role, CreateRoleData } from '../../services/roleService';
import { permissionService, Permission } from '../../services/permissionService';
import Swal from 'sweetalert2';

export function useRolesManagement() {
  const { hasPermission } = usePermissions();
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [viewDialogOpen, setViewDialogOpen] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState<CreateRoleData>({
    name: '',
    description: '',
    permissions: [],
    active: true,
  });
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [permissionInput, setPermissionInput] = useState<string>('');
  const [availablePermissions, setAvailablePermissions] = useState<string[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState<boolean>(false);

  const fetchRoles = useCallback(async () => {
    try {
      setLoading(true);
      const response = await roleService.getAllRoles();
      setRoles(response.data || []);
      setError(null);
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al cargar roles';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Obtiene todos los permisos disponibles desde la API
   */
  const fetchAvailablePermissions = useCallback(async () => {
    try {
      setLoadingPermissions(true);
      const response = await permissionService.getAllPermissions();
      // Obtener solo los nombres de los permisos activos
      const permissionNames = (response.data || [])
        .filter((p: Permission) => p.active)
        .map((p: Permission) => p.name);
      setAvailablePermissions(permissionNames);
    } catch (err: any) {
      // Si falla al cargar permisos, usar lista vacía
      console.warn('No se pudieron cargar los permisos desde la API:', err);
      setAvailablePermissions([]);
    } finally {
      setLoadingPermissions(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
    fetchAvailablePermissions();
  }, [fetchRoles, fetchAvailablePermissions]);

  const handleOpenCreate = async () => {
    setIsEdit(false);
    setFormData({
      name: '',
      description: '',
      permissions: [],
      active: true,
    });
    setSelectedRole(null);
    // Recargar permisos disponibles cuando se abre el diálogo
    await fetchAvailablePermissions();
    setDialogOpen(true);
  };

  const handleOpenEdit = async (role: Role) => {
    setIsEdit(true);
    setFormData({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions || [],
      active: role.active,
    });
    setSelectedRole(role);
    // Recargar permisos disponibles cuando se abre el diálogo
    await fetchAvailablePermissions();
    setDialogOpen(true);
  };

  const handleOpenView = (role: Role) => {
    setSelectedRole(role);
    setViewDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setViewDialogOpen(false);
    setDeleteDialogOpen(false);
    setSelectedRole(null);
    setFormData({
      name: '',
      description: '',
      permissions: [],
      active: true,
    });
    setPermissionInput('');
  };

  const handleOpenDelete = (role: Role) => {
    setSelectedRole(role);
    setDeleteDialogOpen(true);
  };

  const handleAddPermission = () => {
    if (permissionInput.trim() && !formData.permissions?.includes(permissionInput.trim())) {
      setFormData({
        ...formData,
        permissions: [...(formData.permissions || []), permissionInput.trim()],
      });
      setPermissionInput('');
    }
  };

  const handleRemovePermission = (permission: string) => {
    setFormData({
      ...formData,
      permissions: formData.permissions?.filter((p) => p !== permission) || [],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const roleToUpdate = selectedRole;
    const isEditing = isEdit;
    const formDataToSubmit = { ...formData };
    handleClose();

    try {
      if (isEditing && roleToUpdate) {
        const response = await roleService.updateRole(roleToUpdate.id, formDataToSubmit);
        await Swal.fire({
          icon: 'success',
          title: '¡Actualizado!',
          text: response.message || 'Rol actualizado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
      } else {
        const response = await roleService.createRole(formDataToSubmit);
        await Swal.fire({
          icon: 'success',
          title: '¡Creado!',
          text: response.message || 'Rol creado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
      }
      fetchRoles();
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al guardar rol';
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      });
    }
  };

  const handleDelete = async () => {
    if (!selectedRole) return;

    const roleToDelete = selectedRole;
    handleClose();

    try {
      const response = await roleService.deleteRole(roleToDelete.id);
      await Swal.fire({
        icon: 'success',
        title: '¡Eliminado!',
        text: response.message || 'Rol eliminado exitosamente',
        confirmButtonColor: '#3B82F6',
        timer: 2000,
      });
      fetchRoles();
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al eliminar rol';
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      });
    }
  };

  return {
    hasPermission,
    menuOpen,
    setMenuOpen,
    roles,
    loading,
    error,
    setError,
    dialogOpen,
    viewDialogOpen,
    deleteDialogOpen,
    selectedRole,
    formData,
    setFormData,
    isEdit,
    permissionInput,
    setPermissionInput,
    availablePermissions,
    loadingPermissions,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleOpenDelete,
    handleClose,
    handleAddPermission,
    handleRemovePermission,
    handleSubmit,
    handleDelete,
  };
}

import { useState, useEffect, useCallback } from 'react';
import { permissionService, Permission, CreatePermissionData, UpdatePermissionData } from '../../services/permissionService';
import Swal from 'sweetalert2';

export function usePermissionsManagement() {
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [viewDialogOpen, setViewDialogOpen] = useState<boolean>(false);
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);
  const [formData, setFormData] = useState<CreatePermissionData>({
    name: '',
    description: '',
    active: true,
  });
  const [isEdit, setIsEdit] = useState<boolean>(false);

  const fetchPermissions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await permissionService.getAllPermissions();
      setPermissions(response.data || []);
      setError(null);
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al cargar permisos';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const handleOpenCreate = () => {
    setIsEdit(false);
    setFormData({
      name: '',
      description: '',
      active: true,
    });
    setSelectedPermission(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (permission: Permission) => {
    setIsEdit(true);
    setFormData({
      name: permission.name,
      description: permission.description || '',
      active: permission.active,
    });
    setSelectedPermission(permission);
    setDialogOpen(true);
  };

  const handleOpenView = (permission: Permission) => {
    setSelectedPermission(permission);
    setViewDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setViewDialogOpen(false);
    setSelectedPermission(null);
    setFormData({
      name: '',
      description: '',
      active: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const permissionToUpdate = selectedPermission;
    const isEditing = isEdit;
    const formDataToSubmit = { ...formData };
    handleClose();

    try {
      if (isEditing && permissionToUpdate) {
        const updateData: UpdatePermissionData = {
          name: formDataToSubmit.name,
          description: formDataToSubmit.description || undefined,
          active: formDataToSubmit.active,
        };
        const response = await permissionService.updatePermission(permissionToUpdate.id, updateData);
        await Swal.fire({
          icon: 'success',
          title: '¡Actualizado!',
          text: response.message || 'Permiso actualizado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
      } else {
        const createData: CreatePermissionData = {
          name: formDataToSubmit.name,
          description: formDataToSubmit.description || undefined,
          active: formDataToSubmit.active,
        };
        const response = await permissionService.createPermission(createData);
        await Swal.fire({
          icon: 'success',
          title: '¡Creado!',
          text: response.message || 'Permiso creado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
      }
      fetchPermissions();
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al guardar permiso';
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      });
    }
  };

  /**
   * Maneja la eliminación de un permiso
   */
  const handleDelete = async (permission: Permission) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará permanentemente el permiso "${permission.name}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      try {
        const response = await permissionService.deletePermission(permission.id);
        await Swal.fire({
          icon: 'success',
          title: '¡Eliminado!',
          text: response.message || 'Permiso eliminado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
        fetchPermissions();
      } catch (err: any) {
        const errorMessage = err.message || err.response?.data?.message || 'Error al eliminar permiso';
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errorMessage,
          confirmButtonColor: '#EF4444',
        });
      }
    }
  };

  return {
    menuOpen,
    setMenuOpen,
    permissions,
    loading,
    error,
    setError,
    dialogOpen,
    viewDialogOpen,
    selectedPermission,
    formData,
    setFormData,
    isEdit,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleClose,
    handleSubmit,
    handleDelete,
  };
}

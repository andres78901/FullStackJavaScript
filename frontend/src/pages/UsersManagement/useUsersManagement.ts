import { useState, useEffect, useCallback } from 'react';
import { userService, User, CreateUserData, UpdateUserData } from '../../services/userService';
import { roleService, Role } from '../../services/roleService';
import Swal from 'sweetalert2';

export function useUsersManagement() {
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [viewDialogOpen, setViewDialogOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<CreateUserData>({
    email: '',
    password: '',
    roleId: '',
    active: true,
  });
  const [isEdit, setIsEdit] = useState<boolean>(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      setUsers(response.data || []);
      setError(null);
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al cargar usuarios';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const response = await roleService.getAllRoles();
      setRoles(response.data || []);
    } catch (err: any) {
      console.error('Error al cargar roles:', err);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [fetchUsers, fetchRoles]);

  const handleOpenCreate = () => {
    setIsEdit(false);
    setFormData({
      email: '',
      password: '',
      roleId: '',
      active: true,
    });
    setSelectedUser(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setIsEdit(true);
    setFormData({
      email: user.email,
      password: '',
      roleId: user.roleId || '',
      active: user.active,
    });
    setSelectedUser(user);
    setDialogOpen(true);
  };

  const handleOpenView = (user: User) => {
    setSelectedUser(user);
    setViewDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setViewDialogOpen(false);
    setSelectedUser(null);
    setFormData({
      email: '',
      password: '',
      roleId: '',
      active: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const userToUpdate = selectedUser;
    const isEditing = isEdit;
    const formDataToSubmit = { ...formData };
    handleClose();

    try {
      if (isEditing && userToUpdate) {
        const updateData: UpdateUserData = {
          email: formDataToSubmit.email,
          roleId: formDataToSubmit.roleId && formDataToSubmit.roleId.trim() !== '' 
            ? formDataToSubmit.roleId 
            : undefined,
          active: formDataToSubmit.active,
        };
        if (formDataToSubmit.password) {
          updateData.password = formDataToSubmit.password;
        }
        const response = await userService.updateUser(userToUpdate.id, updateData);
        await Swal.fire({
          icon: 'success',
          title: '¡Actualizado!',
          text: response.message || 'Usuario actualizado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
      } else {
        const createData: CreateUserData = {
          email: formDataToSubmit.email,
          password: formDataToSubmit.password,
          roleId: formDataToSubmit.roleId && formDataToSubmit.roleId.trim() !== '' 
            ? formDataToSubmit.roleId 
            : undefined,
          active: formDataToSubmit.active,
        };
        const response = await userService.createUser(createData);
        await Swal.fire({
          icon: 'success',
          title: '¡Creado!',
          text: response.message || 'Usuario creado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
      }
      fetchUsers();
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.message || 'Error al guardar usuario';
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      });
    }
  };

  /**
   * Maneja la eliminación de un usuario
   */
  const handleDelete = async (user: User) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará permanentemente el usuario ${user.email}. Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      try {
        const response = await userService.deleteUser(user.id);
        await Swal.fire({
          icon: 'success',
          title: '¡Eliminado!',
          text: response.message || 'Usuario eliminado exitosamente',
          confirmButtonColor: '#3B82F6',
          timer: 2000,
        });
        fetchUsers();
      } catch (err: any) {
        const errorMessage = err.message || err.response?.data?.message || 'Error al eliminar usuario';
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
    users,
    roles,
    loading,
    error,
    setError,
    dialogOpen,
    viewDialogOpen,
    selectedUser,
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

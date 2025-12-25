import { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Hook para verificar permisos del usuario autenticado
 * 
 * @returns Objeto con funciones para verificar permisos
 * 
 * @example
 * const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
 * 
 * if (hasPermission('users.read')) {
 *   // Mostrar botón de usuarios
 * }
 */
export const usePermissions = () => {
  const { user } = useAuth();

  const permissions = useMemo(() => {
    // Si no hay usuario, retornar undefined para indicar que aún se está cargando
    if (!user) {
      return undefined;
    }
    // Si hay usuario pero no tiene permisos definidos, retornar array vacío
    return (user as any)?.permissions || [];
  }, [user]);

  /**
   * Verifica si el usuario tiene un permiso específico
   * @param permission - Permiso a verificar
   * @returns true si el usuario tiene el permiso
   */
  const hasPermission = (permission: string): boolean => {
    // Si los permisos aún no se han cargado, retornar false
    if (permissions === undefined) {
      return false;
    }
    // Si no hay permisos, retornar false
    if (!permissions || permissions.length === 0) {
      return false;
    }
    return permissions.includes(permission);
  };

  /**
   * Verifica si el usuario tiene al menos uno de los permisos especificados
   * @param permissionList - Array de permisos a verificar
   * @returns true si el usuario tiene al menos uno de los permisos
   */
  const hasAnyPermission = (permissionList: string[]): boolean => {
    if (permissions === undefined || !permissions || permissions.length === 0) {
      return false;
    }
    return permissionList.some((permission) => permissions.includes(permission));
  };

  /**
   * Verifica si el usuario tiene todos los permisos especificados
   * @param permissionList - Array de permisos a verificar
   * @returns true si el usuario tiene todos los permisos
   */
  const hasAllPermissions = (permissionList: string[]): boolean => {
    if (permissions === undefined || !permissions || permissions.length === 0) {
      return false;
    }
    return permissionList.every((permission) => permissions.includes(permission));
  };

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};

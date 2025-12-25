import { useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Hook para verificar si el usuario tiene rol admin o root
 * 
 * @returns true si el usuario es admin o root
 */
export function useIsAdminOrRoot(): boolean {
  const { user } = useAuth();
  
  return useMemo(() => {
    if (!user) {
      return false;
    }

    // El usuario puede tener roleName directamente o necesitamos obtenerlo del perfil
    const userWithRole = user as any;
    
    // Si el usuario tiene roleName, verificamos directamente
    if (userWithRole.roleName) {
      const roleName = userWithRole.roleName.toLowerCase();
      return roleName === 'admin' || roleName === 'root';
    }

    // Si no tiene roleName, intentamos obtenerlo del email o de otra propiedad
    // Por ahora retornamos false si no hay información del rol
    // Nota: Esto requeriría que el backend incluya el roleName en el perfil del usuario
    return false;
  }, [user]);
}

/**
 * Función helper para verificar si un usuario es admin o root
 * Útil para componentes que no pueden usar hooks
 */
export function isAdminOrRoot(user: any): boolean {
  if (!user) {
    return false;
  }

  if (user.roleName) {
    const roleName = user.roleName.toLowerCase();
    return roleName === 'admin' || roleName === 'root';
  }

  return false;
}

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, AuthResponse } from '../services/authService';

/**
 * Interfaz para el contexto de autenticación
 */
interface AuthContextType {
  user: AuthResponse['user'] | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  refreshPermissions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provider del contexto de autenticación
 */
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthResponse['user'] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Cargar usuario del storage (localStorage o sessionStorage) al iniciar y actualizar permisos
  useEffect(() => {
    const loadUser = async () => {
      // Determinar qué storage usar según la preferencia rememberMe
      const rememberMe = localStorage.getItem('rememberMe') === 'true';
      const storage = rememberMe ? localStorage : sessionStorage;
      
      const accessToken = storage.getItem('accessToken');
      const userStr = storage.getItem('user');
      const storedUser = userStr ? JSON.parse(userStr) : null;
      
      // Si no hay token o usuario almacenado, no está autenticado
      if (!accessToken || !storedUser) {
        setLoading(false);
        return;
      }

      // Establecer tokens en authService para que axios los use
      if (rememberMe) {
        localStorage.setItem('accessToken', accessToken);
        if (storage.getItem('refreshToken')) {
          localStorage.setItem('refreshToken', storage.getItem('refreshToken')!);
        }
      } else {
        // Para sessionStorage, también poner en localStorage temporalmente para axios
        localStorage.setItem('accessToken', accessToken);
        if (storage.getItem('refreshToken')) {
          localStorage.setItem('refreshToken', storage.getItem('refreshToken')!);
        }
      }

      try {
        // Actualizar permisos y rol desde el servidor
        const profileResponse = await authService.getProfile();
        const userWithPermissions = {
          ...storedUser,
          permissions: profileResponse.data.permissions || [],
          roleName: (profileResponse.data as any).roleName || undefined,
        };
        storage.setItem('user', JSON.stringify(userWithPermissions));
        setUser(userWithPermissions);
      } catch (error) {
        // Si falla (por ejemplo, token expirado), limpiar todo y cerrar sesión
        console.error('Error al cargar perfil del usuario:', error);
        authService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  /**
   * Inicia sesión con email y password
   * @param rememberMe - Si es true, usa localStorage (persiste entre sesiones), si es false usa sessionStorage (solo para la sesión actual)
   */
  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<void> => {
    try {
      const response = await authService.login({ email, password });
      const { accessToken, refreshToken, user: userData } = response.data;

      // Seleccionar el storage según rememberMe
      const storage = rememberMe ? localStorage : sessionStorage;

      // Guardar tokens en el storage seleccionado
      storage.setItem('accessToken', accessToken);
      storage.setItem('refreshToken', refreshToken);

      // Obtener permisos y rol del perfil
      const profileResponse = await authService.getProfile();
      const userWithPermissions = {
        ...userData,
        permissions: profileResponse.data.permissions || [],
        roleName: (profileResponse.data as any).roleName || undefined,
      };
      storage.setItem('user', JSON.stringify(userWithPermissions));
      
      // Guardar preferencia de rememberMe para saber dónde buscar tokens al cargar
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
        // También limpiar localStorage si existía algo previo
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
      
      setUser(userWithPermissions);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al iniciar sesión';
      throw new Error(errorMessage);
    }
  };

  /**
   * Registra un nuevo usuario
   */
  const register = async (email: string, password: string): Promise<void> => {
    try {
      const response = await authService.register({ email, password });
      const { accessToken, refreshToken, user: userData } = response.data;

      // Guardar tokens primero
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Obtener permisos y rol del perfil
      const profileResponse = await authService.getProfile();
      const userWithPermissions = {
        ...userData,
        permissions: profileResponse.data.permissions || [],
        roleName: (profileResponse.data as any).roleName || undefined,
      };
      localStorage.setItem('user', JSON.stringify(userWithPermissions));
      setUser(userWithPermissions);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al registrar usuario';
      throw new Error(errorMessage);
    }
  };

  /**
   * Cierra sesión (limpia tanto localStorage como sessionStorage)
   */
  const logout = (): void => {
    authService.logout();
    setUser(null);
  };

  /**
   * Refresca los permisos del usuario desde el servidor
   */
  const refreshPermissions = async (): Promise<void> => {
    if (!user) return;
    
    try {
      const profileResponse = await authService.getProfile();
      const updatedUser = {
        ...user,
        permissions: profileResponse.data.permissions || [],
        roleName: (profileResponse.data as any).roleName || undefined,
      };
      
      // Guardar en el storage correspondiente según rememberMe
      const rememberMe = localStorage.getItem('rememberMe') === 'true';
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('user', JSON.stringify(updatedUser));
      
      setUser(updatedUser);
    } catch (error) {
      console.error('Error al refrescar permisos:', error);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    refreshPermissions,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook para usar el contexto de autenticación
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

import apiClient from '../config/axios';

/**
 * Interfaz para los datos de registro
 */
export interface RegisterData {
  email: string;
  password: string;
}

/**
 * Interfaz para los datos de login
 */
export interface LoginData {
  email: string;
  password: string;
}

/**
 * Interfaz para la respuesta de autenticación
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    createdAt: string;
    permissions?: string[];
  };
}

/**
 * Interfaz para la respuesta de la API
 */
export interface ApiResponse<T> {
  data: T;
  message: string;
  code: number;
}

/**
 * Servicio de autenticación que maneja registro, login y renovación de tokens
 */
export const authService = {
  /**
   * Registra un nuevo usuario
   * @param registerData - Datos del usuario a registrar
   * @returns Respuesta con tokens y datos del usuario
   */
  async register(registerData: RegisterData): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/register',
      registerData
    );
    return response.data;
  },

  /**
   * Inicia sesión con email y password
   * @param loginData - Credenciales del usuario
   * @returns Respuesta con tokens y datos del usuario
   */
  async login(loginData: LoginData): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      loginData
    );
    return response.data;
  },

  /**
   * Renueva el access token usando el refresh token
   * @param refreshToken - Refresh token actual
   * @returns Respuesta con nuevos tokens
   */
  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/auth/refresh',
      { refreshToken }
    );
    return response.data;
  },

  /**
   * Obtiene el perfil del usuario autenticado
   * @returns Datos del usuario
   */
  async getProfile(): Promise<ApiResponse<AuthResponse['user']>> {
    const response = await apiClient.get<ApiResponse<AuthResponse['user']>>(
      '/auth/profile'
    );
    return response.data;
  },

  /**
   * Cierra sesión (elimina tokens del localStorage y sessionStorage)
   */
  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('user');
  },

  /**
   * Verifica si el usuario está autenticado
   * @returns true si hay un token guardado (en localStorage o sessionStorage)
   */
  isAuthenticated(): boolean {
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    const storage = rememberMe ? localStorage : sessionStorage;
    return !!storage.getItem('accessToken');
  },

  /**
   * Obtiene el usuario guardado en localStorage o sessionStorage según rememberMe
   * @returns Usuario o null
   */
  getStoredUser(): AuthResponse['user'] | null {
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    const storage = rememberMe ? localStorage : sessionStorage;
    const userStr = storage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  /**
   * Refresca los permisos del usuario desde el servidor
   * @returns Datos actualizados del usuario con permisos
   */
  async refreshPermissions(): Promise<ApiResponse<AuthResponse['user']>> {
    const profileResponse = await this.getProfile();
    // Actualizar el usuario en el storage correspondiente
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    const storage = rememberMe ? localStorage : sessionStorage;
    const storedUser = this.getStoredUser();
    if (storedUser) {
      const updatedUser = {
        ...storedUser,
        permissions: profileResponse.data.permissions || [],
        roleName: (profileResponse.data as any).roleName || undefined,
      };
      storage.setItem('user', JSON.stringify(updatedUser));
    }
    return profileResponse;
  },
};

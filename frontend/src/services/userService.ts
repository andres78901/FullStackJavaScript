import apiClient from '../config/axios';

/**
 * Interfaz para los datos de usuario
 */
export interface User {
  id: string;
  email: string;
  roleId?: string;
  roleName?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear un usuario
 */
export interface CreateUserData {
  email: string;
  password: string;
  roleId?: string;
  active?: boolean;
}

/**
 * Interfaz para actualizar un usuario
 */
export interface UpdateUserData {
  email?: string;
  password?: string;
  roleId?: string;
  active?: boolean;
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
 * Interfaz para la respuesta con conteo
 */
export interface ApiResponseWithCount<T> {
  data: T;
  count: number;
  message: string;
  code: number;
}

/**
 * Servicio para la gestión de usuarios
 */
export const userService = {
  /**
   * Obtiene todos los usuarios
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns Lista de usuarios con conteo total
   */
  async getAllUsers(
    page?: number,
    size?: number,
  ): Promise<ApiResponseWithCount<User[]>> {
    const params: any = {};
    if (page) params.page = page;
    if (size) params.size = size;

    const response = await apiClient.get<ApiResponseWithCount<User[]>>(
      '/users',
      { params }
    );
    return response.data;
  },

  /**
   * Obtiene un usuario por ID
   * @param id - ID del usuario
   * @returns Datos del usuario
   */
  async getUserById(id: string): Promise<ApiResponse<User>> {
    const response = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
    return response.data;
  },

  /**
   * Crea un nuevo usuario
   * @param userData - Datos del usuario a crear
   * @returns Datos del usuario creado
   */
  async createUser(userData: CreateUserData): Promise<ApiResponse<User>> {
    const response = await apiClient.post<ApiResponse<User>>('/users', userData);
    return response.data;
  },

  /**
   * Actualiza un usuario existente
   * @param id - ID del usuario a actualizar
   * @param userData - Datos a actualizar
   * @returns Datos del usuario actualizado
   */
  async updateUser(
    id: string,
    userData: UpdateUserData,
  ): Promise<ApiResponse<User>> {
    const response = await apiClient.put<ApiResponse<User>>(
      `/users/${id}`,
      userData
    );
    return response.data;
  },

  /**
   * Elimina un usuario
   * @param id - ID del usuario a eliminar
   * @returns Mensaje de confirmación
   */
  async deleteUser(id: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete<ApiResponse<void>>(`/users/${id}`);
    return response.data;
  },
};

import apiClient from '../config/axios';

/**
 * Interfaz para los datos de permiso
 */
export interface Permission {
  id: string;
  name: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear un permiso
 */
export interface CreatePermissionData {
  name: string;
  description?: string;
  active?: boolean;
}

/**
 * Interfaz para actualizar un permiso
 */
export interface UpdatePermissionData {
  name?: string;
  description?: string;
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
 * Servicio para la gestión de permisos
 */
export const permissionService = {
  /**
   * Obtiene todos los permisos
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns Lista de permisos con conteo total
   */
  async getAllPermissions(
    page?: number,
    size?: number,
  ): Promise<ApiResponseWithCount<Permission[]>> {
    const params: any = {};
    if (page) params.page = page;
    if (size) params.size = size;

    const response = await apiClient.get<ApiResponseWithCount<Permission[]>>(
      '/permissions',
      { params }
    );
    return response.data;
  },

  /**
   * Obtiene un permiso por ID
   * @param id - ID del permiso
   * @returns Datos del permiso
   */
  async getPermissionById(id: string): Promise<ApiResponse<Permission>> {
    const response = await apiClient.get<ApiResponse<Permission>>(
      `/permissions/${id}`
    );
    return response.data;
  },

  /**
   * Crea un nuevo permiso
   * @param permissionData - Datos del permiso a crear
   * @returns Datos del permiso creado
   */
  async createPermission(
    permissionData: CreatePermissionData,
  ): Promise<ApiResponse<Permission>> {
    const response = await apiClient.post<ApiResponse<Permission>>(
      '/permissions',
      permissionData
    );
    return response.data;
  },

  /**
   * Actualiza un permiso existente
   * @param id - ID del permiso a actualizar
   * @param permissionData - Datos a actualizar
   * @returns Datos del permiso actualizado
   */
  async updatePermission(
    id: string,
    permissionData: UpdatePermissionData,
  ): Promise<ApiResponse<Permission>> {
    const response = await apiClient.put<ApiResponse<Permission>>(
      `/permissions/${id}`,
      permissionData
    );
    return response.data;
  },

  /**
   * Elimina un permiso
   * @param id - ID del permiso a eliminar
   * @returns Mensaje de confirmación
   */
  async deletePermission(id: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete<ApiResponse<void>>(`/permissions/${id}`);
    return response.data;
  },
};

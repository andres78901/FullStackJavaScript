import apiClient from '../config/axios';

/**
 * Interfaz para los datos de rol
 */
export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear un rol
 */
export interface CreateRoleData {
  name: string;
  description?: string;
  permissions?: string[];
  active?: boolean;
}

/**
 * Interfaz para actualizar un rol
 */
export interface UpdateRoleData {
  name?: string;
  description?: string;
  permissions?: string[];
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
 * Servicio para la gestión de roles y privilegios
 */
export const roleService = {
  /**
   * Obtiene todos los roles
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns Lista de roles con conteo total
   */
  async getAllRoles(
    page?: number,
    size?: number,
  ): Promise<ApiResponseWithCount<Role[]>> {
    const params: any = {};
    if (page) params.page = page;
    if (size) params.size = size;

    const response = await apiClient.get<ApiResponseWithCount<Role[]>>(
      '/roles',
      { params }
    );
    return response.data;
  },

  /**
   * Obtiene un rol por ID
   * @param id - ID del rol
   * @returns Datos del rol
   */
  async getRoleById(id: string): Promise<ApiResponse<Role>> {
    const response = await apiClient.get<ApiResponse<Role>>(`/roles/${id}`);
    return response.data;
  },

  /**
   * Crea un nuevo rol
   * @param roleData - Datos del rol a crear
   * @returns Datos del rol creado
   */
  async createRole(roleData: CreateRoleData): Promise<ApiResponse<Role>> {
    const response = await apiClient.post<ApiResponse<Role>>('/roles', roleData);
    return response.data;
  },

  /**
   * Actualiza un rol existente
   * @param id - ID del rol a actualizar
   * @param roleData - Datos a actualizar
   * @returns Datos del rol actualizado
   */
  async updateRole(
    id: string,
    roleData: UpdateRoleData,
  ): Promise<ApiResponse<Role>> {
    const response = await apiClient.put<ApiResponse<Role>>(
      `/roles/${id}`,
      roleData
    );
    return response.data;
  },

  /**
   * Elimina un rol existente
   * @param id - ID del rol a eliminar
   * @returns Confirmación de eliminación
   */
  async deleteRole(id: string): Promise<ApiResponse<null>> {
    const response = await apiClient.delete<ApiResponse<null>>(`/roles/${id}`);
    return response.data;
  },
};

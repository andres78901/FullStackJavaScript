import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RolesService } from './roles.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RoleResponseDto } from '../dto/role-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard, RequirePermissions } from '../auth/guards/permissions.guard';

/**
 * Controlador para la gestión de roles y privilegios
 *
 * Proporciona endpoints para:
 * - Listar todos los roles
 * - Obtener un rol por ID
 * - Crear un nuevo rol
 * - Actualizar un rol existente
 */
@ApiTags('roles')
@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('roles.read')
@ApiBearerAuth()
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  /**
   * Obtiene todos los roles del sistema
   *
   * @summary Lista todos los roles
   * @remarks
   * Este endpoint devuelve todos los roles registrados en el sistema.
   * Soporta paginación opcional mediante query parameters.
   *
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns ApiResponse con lista de roles y total de registros
   *
   * @response 200 Lista de roles obtenida exitosamente.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 500 Error interno del servidor.
   */
  @Get()
  @ApiOperation({
    summary: 'Obtiene todos los roles',
    description:
      'Devuelve una lista de todos los roles registrados en el sistema. Soporta paginación opcional.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número de página',
  })
  @ApiQuery({
    name: 'size',
    required: false,
    type: Number,
    description: 'Tamaño de página',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de roles obtenida exitosamente',
    type: ApiResponseWithCountDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async getAllRoles(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ): Promise<ApiResponseWithCountDto<RoleResponseDto[]>> {
    return await this.rolesService.getAllRoles(page, size);
  }

  /**
   * Obtiene un rol por su ID
   *
   * @summary Obtiene un rol específico
   * @remarks
   * Este endpoint devuelve la información completa de un rol específico.
   *
   * @param id - ID del rol a obtener
   * @returns ApiResponse con datos del rol
   *
   * @response 200 Rol obtenido exitosamente.
   * @response 404 Rol no encontrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Obtiene un rol por ID',
    description: 'Devuelve la información completa de un rol específico.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del rol a obtener',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Rol obtenido exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Rol no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async getRoleById(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<RoleResponseDto>> {
    return await this.rolesService.getRoleById(id);
  }

  /**
   * Crea un nuevo rol
   *
   * @summary Crea un rol
   * @remarks
   * Este endpoint crea un nuevo rol en el sistema.
   * Valida que el nombre del rol no esté registrado previamente.
   *
   * @param createRoleDto - Datos del rol a crear
   * @returns ApiResponse con datos del rol creado
   *
   * @response 201 Rol creado exitosamente.
   * @response 400 Error de validación.
   * @response 409 El nombre del rol ya existe.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions('roles.create')
  @ApiOperation({
    summary: 'Crea un nuevo rol',
    description:
      'Crea un nuevo rol en el sistema. Valida que el nombre del rol sea único.',
  })
  @ApiBody({ type: CreateRoleDto })
  @ApiResponse({
    status: 201,
    description: 'Rol creado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El nombre del rol ya existe',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async createRole(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<ApiResponseDto<RoleResponseDto>> {
    return await this.rolesService.createRole(createRoleDto);
  }

  /**
   * Actualiza un rol existente
   *
   * @summary Actualiza un rol
   * @remarks
   * Este endpoint actualiza la información de un rol existente.
   * Valida que el nombre del rol no esté en uso por otro rol.
   *
   * @param id - ID del rol a actualizar
   * @param updateRoleDto - Datos a actualizar
   * @returns ApiResponse con datos del rol actualizado
   *
   * @response 200 Rol actualizado exitosamente.
   * @response 404 Rol no encontrado.
   * @response 409 El nombre del rol ya existe.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   */
  @Put(':id')
  @RequirePermissions('roles.update')
  @ApiOperation({
    summary: 'Actualiza un rol',
    description:
      'Actualiza la información de un rol existente. Valida que el nombre del rol sea único.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del rol a actualizar',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: UpdateRoleDto })
  @ApiResponse({
    status: 200,
    description: 'Rol actualizado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Rol no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El nombre del rol ya existe',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async updateRole(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<ApiResponseDto<RoleResponseDto>> {
    return await this.rolesService.updateRole(id, updateRoleDto);
  }

  /**
   * Elimina un rol existente
   *
   * @summary Elimina un rol
   * @remarks
   * Este endpoint elimina un rol del sistema.
   * Requiere el permiso 'roles.delete'.
   *
   * @param id - ID del rol a eliminar
   * @returns ApiResponse confirmando la eliminación
   *
   * @response 200 Rol eliminado exitosamente.
   * @response 404 Rol no encontrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tienes los permisos necesarios para realizar esta acción.
   */
  @Delete(':id')
  @RequirePermissions('roles.delete')
  @ApiOperation({
    summary: 'Elimina un rol',
    description:
      'Elimina un rol del sistema. Requiere el permiso roles.delete.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del rol a eliminar',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Rol eliminado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Rol no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes los permisos necesarios para realizar esta acción',
    type: ApiResponseDto,
  })
  async deleteRole(@Param('id') id: string): Promise<ApiResponseDto<null>> {
    return await this.rolesService.deleteRole(id);
  }
}

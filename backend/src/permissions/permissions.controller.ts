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
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { UpdatePermissionDto } from '../dto/update-permission.dto';
import { PermissionResponseDto } from '../dto/permission-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard, RequirePermissions } from '../auth/guards/permissions.guard';

/**
 * Controlador para la gestión de permisos
 *
 * Proporciona endpoints para:
 * - Listar todos los permisos
 * - Obtener un permiso por ID
 * - Crear un nuevo permiso
 * - Actualizar un permiso existente
 * - Eliminar un permiso
 */
@ApiTags('permissions')
@Controller('permissions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('permissions.manage')
@ApiBearerAuth()
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  /**
   * Obtiene todos los permisos del sistema
   *
   * @summary Lista todos los permisos
   * @remarks
   * Este endpoint devuelve todos los permisos registrados en el sistema.
   * Soporta paginación opcional mediante query parameters.
   * Los permisos se ordenan alfabéticamente por nombre.
   *
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns ApiResponse con lista de permisos y total de registros
   *
   * @response 200 Lista de permisos obtenida exitosamente.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tiene permiso para gestionar permisos.
   * @response 500 Error interno del servidor.
   */
  @Get()
  @ApiOperation({
    summary: 'Obtiene todos los permisos',
    description:
      'Devuelve una lista de todos los permisos registrados en el sistema. Soporta paginación opcional. Requiere el permiso permissions.manage.',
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
    description: 'Lista de permisos obtenida exitosamente',
    type: ApiResponseWithCountDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para gestionar permisos',
    type: ApiResponseDto,
  })
  async getAllPermissions(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ): Promise<ApiResponseWithCountDto<PermissionResponseDto[]>> {
    return await this.permissionsService.getAllPermissions(page, size);
  }

  /**
   * Obtiene un permiso por su ID
   *
   * @summary Obtiene un permiso específico
   * @remarks
   * Este endpoint devuelve la información completa de un permiso específico.
   *
   * @param id - ID del permiso a obtener
   * @returns ApiResponse con datos del permiso
   *
   * @response 200 Permiso obtenido exitosamente.
   * @response 404 Permiso no encontrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tiene permiso para gestionar permisos.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Obtiene un permiso por ID',
    description: 'Devuelve la información completa de un permiso específico. Requiere el permiso permissions.manage.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del permiso a obtener',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Permiso obtenido exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Permiso no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para gestionar permisos',
    type: ApiResponseDto,
  })
  async getPermissionById(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<PermissionResponseDto>> {
    return await this.permissionsService.getPermissionById(id);
  }

  /**
   * Crea un nuevo permiso
   *
   * @summary Crea un permiso
   * @remarks
   * Este endpoint crea un nuevo permiso en el sistema.
   * Valida que el nombre del permiso no esté registrado previamente.
   * El formato recomendado para el nombre es: entidad.accion (ej: users.read, roles.create).
   *
   * @param createPermissionDto - Datos del permiso a crear
   * @returns ApiResponse con datos del permiso creado
   *
   * @response 201 Permiso creado exitosamente.
   * @response 400 Error de validación.
   * @response 409 El nombre del permiso ya existe.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tiene permiso para gestionar permisos.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crea un nuevo permiso',
    description:
      'Crea un nuevo permiso en el sistema. Valida que el nombre del permiso sea único. Requiere el permiso permissions.manage.',
  })
  @ApiBody({ type: CreatePermissionDto })
  @ApiResponse({
    status: 201,
    description: 'Permiso creado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El nombre del permiso ya existe',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para gestionar permisos',
    type: ApiResponseDto,
  })
  async createPermission(
    @Body() createPermissionDto: CreatePermissionDto,
  ): Promise<ApiResponseDto<PermissionResponseDto>> {
    return await this.permissionsService.createPermission(createPermissionDto);
  }

  /**
   * Actualiza un permiso existente
   *
   * @summary Actualiza un permiso
   * @remarks
   * Este endpoint actualiza la información de un permiso existente.
   * Valida que el nombre del permiso no esté en uso por otro permiso.
   *
   * @param id - ID del permiso a actualizar
   * @param updatePermissionDto - Datos a actualizar
   * @returns ApiResponse con datos del permiso actualizado
   *
   * @response 200 Permiso actualizado exitosamente.
   * @response 404 Permiso no encontrado.
   * @response 409 El nombre del permiso ya existe.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tiene permiso para gestionar permisos.
   */
  @Put(':id')
  @ApiOperation({
    summary: 'Actualiza un permiso',
    description:
      'Actualiza la información de un permiso existente. Valida que el nombre del permiso sea único. Requiere el permiso permissions.manage.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del permiso a actualizar',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: UpdatePermissionDto })
  @ApiResponse({
    status: 200,
    description: 'Permiso actualizado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Permiso no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El nombre del permiso ya existe',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para gestionar permisos',
    type: ApiResponseDto,
  })
  async updatePermission(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<ApiResponseDto<PermissionResponseDto>> {
    return await this.permissionsService.updatePermission(
      id,
      updatePermissionDto,
    );
  }

  /**
   * Elimina un permiso del sistema
   *
   * @summary Elimina un permiso
   * @remarks
   * Este endpoint elimina permanentemente un permiso del sistema.
   * Esta operación no se puede deshacer.
   * Nota: Eliminar un permiso no afecta los roles que ya lo tienen asignado,
   * pero ese permiso dejará de estar disponible para nuevas asignaciones.
   *
   * @param id - ID del permiso a eliminar
   * @returns ApiResponse con mensaje de éxito
   *
   * @response 200 Permiso eliminado exitosamente.
   * @response 404 Permiso no encontrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tiene permiso para gestionar permisos.
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Elimina un permiso',
    description:
      'Elimina permanentemente un permiso del sistema. Esta operación no se puede deshacer. Requiere el permiso permissions.manage.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del permiso a eliminar',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Permiso eliminado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Permiso no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para gestionar permisos',
    type: ApiResponseDto,
  })
  async deletePermission(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<void>> {
    return await this.permissionsService.deletePermission(id);
  }
}

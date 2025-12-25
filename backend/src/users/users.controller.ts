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
import { UsersService } from './users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { AdminUserResponseDto } from '../dto/user-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard, RequirePermissions } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserDocument } from '../models/user.schema';

/**
 * Controlador para la gestión de usuarios
 *
 * Proporciona endpoints para:
 * - Listar todos los usuarios
 * - Obtener un usuario por ID
 * - Crear un nuevo usuario
 * - Actualizar un usuario existente
 * - Eliminar un usuario
 */
@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('users.read')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Obtiene todos los usuarios del sistema
   *
   * @summary Lista todos los usuarios
   * @remarks
   * Este endpoint devuelve todos los usuarios registrados en el sistema.
   * Soporta paginación opcional mediante query parameters.
   *
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns ApiResponse con lista de usuarios y total de registros
   *
   * @response 200 Lista de usuarios obtenida exitosamente.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 500 Error interno del servidor.
   */
  @Get()
  @ApiOperation({
    summary: 'Obtiene todos los usuarios',
    description:
      'Devuelve una lista de todos los usuarios registrados en el sistema. Soporta paginación opcional.',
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
    description: 'Lista de usuarios obtenida exitosamente',
    type: ApiResponseWithCountDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async getAllUsers(
    @Query('page') page?: number,
    @Query('size') size?: number,
  ): Promise<ApiResponseWithCountDto<AdminUserResponseDto[]>> {
    return await this.usersService.getAllUsers(page, size);
  }

  /**
   * Obtiene un usuario por su ID
   *
   * @summary Obtiene un usuario específico
   * @remarks
   * Este endpoint devuelve la información completa de un usuario específico.
   *
   * @param id - ID del usuario a obtener
   * @returns ApiResponse con datos del usuario
   *
   * @response 200 Usuario obtenido exitosamente.
   * @response 404 Usuario no encontrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Obtiene un usuario por ID',
    description: 'Devuelve la información completa de un usuario específico.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del usuario a obtener',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Usuario obtenido exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Usuario no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async getUserById(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<AdminUserResponseDto>> {
    return await this.usersService.getUserById(id);
  }

  /**
   * Crea un nuevo usuario
   *
   * @summary Crea un usuario
   * @remarks
   * Este endpoint crea un nuevo usuario en el sistema.
   * Valida que el email no esté registrado previamente.
   * Si se proporciona un roleId, valida que el rol exista.
   *
   * @param createUserDto - Datos del usuario a crear
   * @returns ApiResponse con datos del usuario creado
   *
   * @response 201 Usuario creado exitosamente.
   * @response 400 Error de validación.
   * @response 409 El correo electrónico ya está registrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions('users.create')
  @ApiOperation({
    summary: 'Crea un nuevo usuario',
    description:
      'Crea un nuevo usuario en el sistema. Valida email único y existencia del rol si se proporciona.',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({
    status: 201,
    description: 'Usuario creado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El correo electrónico ya está registrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<ApiResponseDto<AdminUserResponseDto>> {
    return await this.usersService.createUser(createUserDto);
  }

  /**
   * Actualiza un usuario existente
   *
   * @summary Actualiza un usuario
   * @remarks
   * Este endpoint actualiza la información de un usuario existente.
   * Valida que el email no esté en uso por otro usuario.
   * Si se proporciona un roleId, valida que el rol exista.
   *
   * @param id - ID del usuario a actualizar
   * @param updateUserDto - Datos a actualizar
   * @returns ApiResponse con datos del usuario actualizado
   *
   * @response 200 Usuario actualizado exitosamente.
   * @response 404 Usuario no encontrado.
   * @response 409 El correo electrónico ya está registrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   */
  @Put(':id')
  @RequirePermissions('users.update')
  @ApiOperation({
    summary: 'Actualiza un usuario',
    description:
      'Actualiza la información de un usuario existente. Valida email único y existencia del rol si se proporciona.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del usuario a actualizar',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({
    status: 200,
    description: 'Usuario actualizado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Usuario no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'El correo electrónico ya está registrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ApiResponseDto<AdminUserResponseDto>> {
    return await this.usersService.updateUser(id, updateUserDto);
  }

  /**
   * Elimina un usuario del sistema
   *
   * @summary Elimina un usuario
   * @remarks
   * Este endpoint elimina permanentemente un usuario del sistema.
   * Esta operación no se puede deshacer.
   *
   * @param id - ID del usuario a eliminar
   * @returns ApiResponse con mensaje de éxito
   *
   * @response 200 Usuario eliminado exitosamente.
   * @response 404 Usuario no encontrado.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 403 No tiene permiso para eliminar usuarios.
   */
  @Delete(':id')
  @RequirePermissions('users.delete')
  @ApiOperation({
    summary: 'Elimina un usuario',
    description:
      'Elimina permanentemente un usuario del sistema. Esta operación no se puede deshacer. Requiere el permiso users.delete.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del usuario a eliminar',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Usuario eliminado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Usuario no encontrado',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tiene permiso para eliminar usuarios o intentó eliminarse a sí mismo',
    type: ApiResponseDto,
  })
  async deleteUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: User,
  ): Promise<ApiResponseDto<void>> {
    const currentUserDocument = currentUser as UserDocument;
    return await this.usersService.deleteUser(id, currentUserDocument._id.toString());
  }
}

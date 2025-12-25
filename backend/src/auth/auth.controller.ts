import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { AuthResponseDto, UserResponseDto } from '../dto/auth-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { User, UserDocument } from '../models/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from '../models/role.schema';

/**
 * Controlador de autenticación que gestiona el registro, login y renovación de tokens
 *
 * Proporciona endpoints para:
 * - Registrar nuevos usuarios
 * - Autenticar usuarios existentes
 * - Renovar tokens de acceso
 * - Obtener perfil del usuario autenticado
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {}

  /**
   * Registra un nuevo usuario en el sistema
   *
   * @summary Crea un nuevo usuario y genera tokens de autenticación
   * @remarks
   * Este endpoint recibe un objeto con email y password.
   * Valida que el email no esté registrado previamente.
   * Hashea la contraseña antes de guardarla en la base de datos.
   * Si el registro es exitoso, devuelve access token, refresh token e información del usuario.
   *
   * @param registerDto - Objeto con email y password del usuario a registrar
   * @returns ApiResponse con access token, refresh token e información del usuario
   *
   * @response 201 Usuario registrado exitosamente. Devuelve ApiResponse con tokens y datos del usuario.
   * @response 400 Error de validación. Se devuelven los mensajes de error en ApiResponse.
   * @response 409 Conflicto: el correo electrónico ya está registrado.
   * @response 500 Error interno del servidor.
   *
   * @example
   * 🔹 Ejemplo de éxito:
   * {
   *   "code": 201,
   *   "message": "Usuario registrado correctamente",
   *   "data": {
   *     "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *     "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *     "user": {
   *       "id": "507f1f77bcf86cd799439011",
   *       "email": "usuario@example.com",
   *       "createdAt": "2024-01-01T00:00:00.000Z"
   *     }
   *   }
   * }
   *
   * @example
   * 🔹 Ejemplo de error:
   * {
   *   "code": 409,
   *   "message": "El correo electrónico ya está registrado",
   *   "data": null
   * }
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registra un nuevo usuario',
    description:
      'Crea un nuevo usuario en el sistema con email y password. Devuelve tokens de autenticación.',
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'Usuario registrado exitosamente',
    type: ApiResponseDto<AuthResponseDto>,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 409,
    description: 'El correo electrónico ya está registrado',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor',
    type: ApiResponseDto<null>,
  })
  async register(
    @Body() registerDto: RegisterDto,
  ): Promise<ApiResponseDto<AuthResponseDto>> {
    const result = await this.authService.register(registerDto);
    return ApiResponseDto.success(
      result,
      `Usuario registrado correctamente con id ${result.user.id}`,
      HttpStatus.CREATED,
    );
  }

  /**
   * Autentica un usuario y genera tokens JWT
   *
   * @summary Inicia sesión con email y password
   * @remarks
   * Este endpoint valida las credenciales del usuario.
   * Si las credenciales son válidas, genera nuevos tokens de acceso y refresh.
   * Actualiza el refresh token en la base de datos.
   *
   * @param loginDto - Objeto con email y password del usuario
   * @returns ApiResponse con access token, refresh token e información del usuario
   *
   * @response 200 Usuario autenticado exitosamente. Devuelve ApiResponse con tokens y datos del usuario.
   * @response 400 Error de validación. Se devuelven los mensajes de error en ApiResponse.
   * @response 401 Credenciales inválidas.
   * @response 500 Error interno del servidor.
   *
   * @example
   * 🔹 Ejemplo de éxito:
   * {
   *   "code": 200,
   *   "message": "Usuario autenticado correctamente",
   *   "data": {
   *     "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *     "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *     "user": {
   *       "id": "507f1f77bcf86cd799439011",
   *       "email": "usuario@example.com",
   *       "createdAt": "2024-01-01T00:00:00.000Z"
   *     }
   *   }
   * }
   *
   * @example
   * 🔹 Ejemplo de error:
   * {
   *   "code": 401,
   *   "message": "Credenciales inválidas",
   *   "data": null
   * }
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Inicia sesión',
    description:
      'Autentica un usuario con email y password. Devuelve tokens de autenticación.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Usuario autenticado exitosamente',
    type: ApiResponseDto<AuthResponseDto>,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales inválidas',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor',
    type: ApiResponseDto<null>,
  })
  async login(
    @Body() loginDto: LoginDto,
  ): Promise<ApiResponseDto<AuthResponseDto>> {
    const result = await this.authService.login(loginDto);
    return ApiResponseDto.success(
      result,
      `Usuario autenticado correctamente con id ${result.user.id}`,
      HttpStatus.OK,
    );
  }

  /**
   * Renueva el access token usando un refresh token válido
   *
   * @summary Renueva tokens de autenticación
   * @remarks
   * Este endpoint valida el refresh token proporcionado.
   * Si es válido, genera un nuevo par de tokens (access y refresh).
   * Actualiza el refresh token en la base de datos.
   *
   * @param refreshTokenDto - Objeto con el refresh token
   * @returns ApiResponse con nuevos access token, refresh token e información del usuario
   *
   * @response 200 Tokens renovados exitosamente. Devuelve ApiResponse con nuevos tokens y datos del usuario.
   * @response 400 Error de validación. Se devuelven los mensajes de error en ApiResponse.
   * @response 401 Refresh token inválido o expirado.
   * @response 500 Error interno del servidor.
   *
   * @example
   * 🔹 Ejemplo de éxito:
   * {
   *   "code": 200,
   *   "message": "Tokens renovados correctamente",
   *   "data": {
   *     "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *     "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *     "user": {
   *       "id": "507f1f77bcf86cd799439011",
   *       "email": "usuario@example.com",
   *       "createdAt": "2024-01-01T00:00:00.000Z"
   *     }
   *   }
   * }
   *
   * @example
   * 🔹 Ejemplo de error:
   * {
   *   "code": 401,
   *   "message": "Refresh token inválido o expirado",
   *   "data": null
   * }
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Renueva tokens de autenticación',
    description:
      'Genera nuevos tokens de acceso y refresh usando un refresh token válido.',
  })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({
    status: 200,
    description: 'Tokens renovados exitosamente',
    type: ApiResponseDto<AuthResponseDto>,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token inválido o expirado',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor',
    type: ApiResponseDto<null>,
  })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<ApiResponseDto<AuthResponseDto>> {
    const result = await this.authService.refreshToken(refreshTokenDto);
    return ApiResponseDto.success(
      result,
      `Tokens renovados correctamente para el usuario con id ${result.user.id}`,
      HttpStatus.OK,
    );
  }

  /**
   * Obtiene el perfil del usuario autenticado
   *
   * @summary Obtiene información del usuario autenticado
   * @remarks
   * Este endpoint requiere autenticación mediante JWT.
   * El usuario se obtiene del token JWT validado por el guard.
   * Devuelve la información del usuario sin datos sensibles.
   *
   * @param user - Usuario extraído del token JWT por el decorador @CurrentUser
   * @returns ApiResponse con información del usuario autenticado
   *
   * @response 200 Perfil obtenido exitosamente. Devuelve ApiResponse con datos del usuario.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 500 Error interno del servidor.
   *
   * @example
   * 🔹 Ejemplo de éxito:
   * {
   *   "code": 200,
   *   "message": "Perfil obtenido correctamente",
   *   "data": {
   *     "id": "507f1f77bcf86cd799439011",
   *     "email": "usuario@example.com",
   *     "createdAt": "2024-01-01T00:00:00.000Z"
   *   }
   * }
   *
   * @example
   * 🔹 Ejemplo de error:
   * {
   *   "code": 401,
   *   "message": "No autenticado",
   *   "data": null
   * }
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Obtiene el perfil del usuario autenticado',
    description:
      'Devuelve la información del usuario autenticado mediante token JWT.',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil obtenido exitosamente',
    type: ApiResponseDto<UserResponseDto>,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto<null>,
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor',
    type: ApiResponseDto<null>,
  })
  async getProfile(@CurrentUser() user: User): Promise<ApiResponseDto<UserResponseDto>> {
    const userDocument = user as UserDocument;
    const userWithPermissions = user as any; // UserWithPermissions
    
    // Obtener el nombre del rol si existe
    let roleName: string | undefined;
    if (userDocument.roleId) {
      const role = await this.roleModel.findById(userDocument.roleId).exec();
      if (role) {
        roleName = role.name;
      }
    }

    const userDto: UserResponseDto = {
      id: userDocument._id.toString(),
      email: userDocument.email,
      createdAt: userDocument.createdAt || new Date(),
      permissions: userWithPermissions.permissions || [],
      roleName,
    };
    return ApiResponseDto.success(
      userDto,
      `Perfil obtenido correctamente para el usuario con id ${userDto.id}`,
      HttpStatus.OK,
    );
  }
}


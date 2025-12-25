import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../models/user.schema';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { AuthResponseDto, UserResponseDto } from '../dto/auth-response.dto';
import { JwtPayload } from './strategies/jwt.strategy';

/**
 * Servicio de autenticación que gestiona el registro, login y renovación de tokens
 *
 * Proporciona métodos para:
 * - Registrar nuevos usuarios con hash de contraseña
 * - Autenticar usuarios y generar tokens JWT
 * - Renovar tokens de acceso usando refresh tokens
 * - Validar usuarios para estrategias de Passport
 * - Generar pares de tokens (access y refresh)
 */
@Injectable()
export class AuthService {
  private readonly jwtRefreshService: JwtService;

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {
    // Crear una segunda instancia de JwtService para refresh tokens con diferente secreto

    this.jwtRefreshService = new JwtService({
      secret:
        process.env.JWT_REFRESH_SECRET ||
        'default-refresh-secret-key-change-in-production',
      signOptions: {
        // @ts-expect-error - expiresIn accepts string but TypeScript expects StringValue type from jsonwebtoken
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
      },
    });
  }

  /**
   * Registra un nuevo usuario en el sistema
   *
   * @param registerDto - Datos del usuario a registrar (email y password)
   * @returns Objeto con access token, refresh token e información del usuario
   * @throws ConflictException si el email ya existe en el sistema
   *
   * @example
   * const result = await authService.register({ email: 'user@example.com', password: 'password123' });
   */
  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password } = registerDto;

    // Verificar si el usuario ya existe
    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    // Crear nuevo usuario (el pre-save hook hasheará la contraseña automáticamente)
    const user = new this.userModel({
      email,
      password,
    });

    await user.save();

    // Generar tokens
    const tokens = await this.generateTokens(user._id.toString(), user.email);

    // Guardar refresh token en la base de datos
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.mapUserToResponseDto(user),
    };
  }

  /**
   * Autentica un usuario y genera tokens JWT
   *
   * @param loginDto - Credenciales del usuario (email y password)
   * @returns Objeto con access token, refresh token e información del usuario
   * @throws UnauthorizedException si las credenciales son inválidas
   *
   * @example
   * const result = await authService.login({ email: 'user@example.com', password: 'password123' });
   */
  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    // Buscar usuario por email
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar contraseña usando el método del schema

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Generar tokens
    const tokens = await this.generateTokens(user._id.toString(), user.email);

    // Guardar refresh token en la base de datos
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.mapUserToResponseDto(user),
    };
  }

  /**
   * Renueva el access token usando un refresh token válido
   *
   * @param refreshTokenDto - Objeto con el refresh token
   * @returns Objeto con nuevo access token, refresh token e información del usuario
   * @throws UnauthorizedException si el refresh token es inválido o ha expirado
   *
   * @example
   * const result = await authService.refreshToken({ refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' });
   */
  async refreshToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<AuthResponseDto> {
    const { refreshToken } = refreshTokenDto;

    try {
      // Verificar y decodificar el refresh token
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const payload = await this.jwtRefreshService.verifyAsync(refreshToken);

      // Buscar usuario por ID y verificar que el refresh token coincida
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const user = await this.userModel.findById(payload.userId).exec();
      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Refresh token inválido');
      }

      // Generar nuevos tokens
      const tokens = await this.generateTokens(user._id.toString(), user.email);

      // Actualizar refresh token en la base de datos
      user.refreshToken = tokens.refreshToken;
      await user.save();

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: this.mapUserToResponseDto(user),
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }
  }

  /**
   * Valida un usuario por email y password (usado por estrategias de Passport)
   *
   * @param email - Email del usuario
   * @param password - Contraseña del usuario
   * @returns Usuario si las credenciales son válidas, null en caso contrario
   *
   * @example
   * const user = await authService.validateUser('user@example.com', 'password123');
   */
  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      return null;
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  /**
   * Genera un par de tokens JWT (access token y refresh token)
   *
   * @param userId - ID del usuario
   * @param email - Email del usuario
   * @returns Objeto con accessToken y refreshToken
   *
   * @example
   * const tokens = await authService.generateTokens('507f1f77bcf86cd799439011', 'user@example.com');
   */
  async generateTokens(
    userId: string,
    email: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: JwtPayload = { userId, email };

    const accessToken = await this.jwtService.signAsync(payload);

    const refreshToken: string =
      await this.jwtRefreshService.signAsync(payload);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Mapea un documento de usuario a DTO de respuesta
   *
   * @param user - Documento de usuario de MongoDB
   * @returns DTO con información del usuario sin datos sensibles
   */
  private mapUserToResponseDto(user: UserDocument): UserResponseDto {
    return {
      id: user._id.toString(),
      email: user.email,
      createdAt: user.createdAt || new Date(),
    };
  }
}


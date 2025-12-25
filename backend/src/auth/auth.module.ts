import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { User, UserSchema } from '../models/user.schema';
import { Role, RoleSchema } from '../models/role.schema';

/**
 * Módulo de autenticación que gestiona el registro, login y renovación de tokens
 *
 * Configura:
 * - JwtModule con secretos para access y refresh tokens
 * - PassportModule para estrategias de autenticación
 * - MongooseModule para el modelo User
 * - JwtStrategy para validar tokens JWT
 */
@Module({
  imports: [
    // Configuración de Passport para estrategias de autenticación
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // Configuración de JWT para access tokens
    // El refresh token se maneja con una instancia separada de JwtService en AuthService
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    JwtModule.register({
      secret:
        process.env.JWT_SECRET || 'default-secret-key-change-in-production',
      signOptions: {
        // @ts-expect-error - expiresIn accepts string but TypeScript expects StringValue type from jsonwebtoken
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      },
    }),

    // Registro de modelos en Mongoose
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule {}


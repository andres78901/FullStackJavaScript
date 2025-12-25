/**
 * Exportación centralizada de todos los módulos, servicios y controladores de autenticación
 *
 * Ejemplo de uso:
 * import { AuthModule, AuthService, AuthController } from './auth';
 * import { JwtStrategy, JwtAuthGuard, CurrentUser } from './auth';
 */

export * from './auth.module';
export * from './auth.service';
export * from './auth.controller';
export * from './strategies/jwt.strategy';
export * from './guards/jwt-auth.guard';
export * from './decorators/current-user.decorator';


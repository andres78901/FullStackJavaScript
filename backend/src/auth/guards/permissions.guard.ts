import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserWithPermissions } from '../strategies/jwt.strategy';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Decorator para especificar qué permisos se requieren para acceder a un endpoint
 *
 * @param permissions - Array de permisos requeridos (cualquiera de ellos)
 * @example
 * @RequirePermissions('users.read', 'users.write')
 * @Get('users')
 */
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Si no se requieren permisos específicos, permitir acceso
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as UserWithPermissions;

    // Si no hay usuario autenticado, el JwtAuthGuard ya debería haberlo manejado
    if (!user) {
      throw new ForbiddenException(
        'No autenticado',
      );
    }

    // Si el usuario no tiene permisos definidos, asignar array vacío
    if (!user.permissions) {
      user.permissions = [];
    }

    // Verificar si el usuario tiene al menos uno de los permisos requeridos
    const hasPermission = requiredPermissions.some((permission) =>
      user.permissions!.includes(permission),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        'No tienes los permisos necesarios para realizar esta acción',
      );
    }

    return true;
  }
}

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../models/user.schema';
import { Role, RoleDocument } from '../../models/role.schema';

/**
 * Guard que verifica si el usuario tiene un rol "admin" o "root"
 * 
 * Uso:
 * @UseGuards(JwtAuthGuard, AdminOrRootGuard)
 * @Post('send-email')
 */
@Injectable()
export class AdminOrRootGuard implements CanActivate {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('No autenticado');
    }

    // El usuario ya viene del JWT strategy como UserWithPermissions (objeto plano)
    // Obtener el ID del usuario (puede ser _id o id dependiendo de cómo viene)
    const userId = (user as any)._id || (user as any).id;
    
    if (!userId) {
      throw new ForbiddenException('No se pudo identificar al usuario');
    }

    // Obtener el usuario completo de la base de datos para verificar el rol
    const userWithRole = await this.userModel.findById(userId).exec();

    if (!userWithRole || !userWithRole.roleId) {
      throw new ForbiddenException(
        'No tienes permisos de administrador para realizar esta acción',
      );
    }

    // Obtener el nombre del rol
    const role = await this.roleModel.findById(userWithRole.roleId).exec();
    if (!role) {
      throw new ForbiddenException(
        'No tienes permisos de administrador para realizar esta acción',
      );
    }

    const roleName = role.name.toLowerCase();
    const isAdminOrRoot = roleName === 'admin' || roleName === 'root';

    if (!isAdminOrRoot) {
      throw new ForbiddenException(
        'Solo los administradores y root pueden realizar esta acción',
      );
    }

    return true;
  }
}

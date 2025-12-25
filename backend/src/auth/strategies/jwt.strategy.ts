import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../models/user.schema';
import { Role, RoleDocument } from '../../models/role.schema';

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface UserWithPermissions extends User {
  permissions?: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,

      secretOrKey:
        process.env.JWT_SECRET || 'default-secret-key-change-in-production',
    });
  }

  /**
   * Valida el payload del token JWT y retorna el usuario con permisos
   * Este método se ejecuta automáticamente cuando se valida un token
   */
  async validate(payload: JwtPayload): Promise<UserWithPermissions> {
    const { userId } = payload;
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    // Convertir a objeto plano para agregar permisos
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const userWithPermissions = user.toObject() as UserWithPermissions;

    // Cargar permisos del rol si existe
    if (user.roleId) {
      try {
        const role = await this.roleModel.findById(user.roleId).exec();
        if (role && role.active) {
          userWithPermissions.permissions = role.permissions || [];
        } else {
          userWithPermissions.permissions = [];
        }
      } catch (error) {
        // Si hay error al cargar el rol, asignar permisos vacíos
        userWithPermissions.permissions = [];
      }
    } else {
      userWithPermissions.permissions = [];
    }

    return userWithPermissions;
  }
}

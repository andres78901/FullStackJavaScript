import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../models/user.schema';
import { Role, RoleDocument } from '../models/role.schema';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { AdminUserResponseDto } from '../dto/user-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {}

  async getAllUsers(
    page?: number,
    size?: number,
  ): Promise<ApiResponseWithCountDto<AdminUserResponseDto[]>> {
    const skip = page && size ? (page - 1) * size : 0;
    const limit = size || undefined;

    const query = this.userModel.find().populate('roleId', 'name');

    if (limit) {
      query.limit(limit).skip(skip);
    }

    const [data, count] = await Promise.all([
      query.exec(),
      this.userModel.countDocuments(),
    ]);

    const users: AdminUserResponseDto[] = data.map((user) => ({
      id: user._id.toString(),
      email: user.email,
      roleId: user.roleId
        ? (user.roleId as Types.ObjectId).toString()
        : undefined,
      roleName: user.roleId
        ? (user.roleId as any)?.name || undefined
        : undefined,
      active: user.active ?? true,
      createdAt: user.createdAt || new Date(),
      updatedAt: user.updatedAt || new Date(),
    }));

    return ApiResponseWithCountDto.success(
      users,
      count,
      `Usuarios obtenidos correctamente. Total de registros: ${count}`,
      200,
    );
  }

  async getUserById(id: string): Promise<ApiResponseDto<AdminUserResponseDto>> {
    const user = await this.userModel.findById(id).populate('roleId', 'name').exec();

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const userDto: AdminUserResponseDto = {
      id: user._id.toString(),
      email: user.email,
      roleId: user.roleId
        ? (user.roleId as Types.ObjectId).toString()
        : undefined,
      roleName: user.roleId ? (user.roleId as any)?.name || undefined : undefined,
      active: user.active ?? true,
      createdAt: user.createdAt || new Date(),
      updatedAt: user.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      userDto,
      `Usuario obtenido correctamente con id ${id}`,
      200,
    );
  }

  async createUser(
    createUserDto: CreateUserDto,
  ): Promise<ApiResponseDto<AdminUserResponseDto>> {
    // Verificar si el email ya existe
    const existingUser = await this.userModel.findOne({ email: createUserDto.email }).exec();
    if (existingUser) {
      throw new ConflictException(
        `El correo electrónico ${createUserDto.email} ya está registrado`,
      );
    }

    const userData: any = {
      email: createUserDto.email,
      password: createUserDto.password,
      active: createUserDto.active ?? true,
    };

    // Verificar si el rol existe (si se proporciona y no está vacío)
    if (createUserDto.roleId && createUserDto.roleId.trim() !== '') {
      const role = await this.roleModel.findById(createUserDto.roleId).exec();
      if (!role) {
        throw new NotFoundException(
          `Rol con ID ${createUserDto.roleId} no encontrado`,
        );
      }
      userData.roleId = new Types.ObjectId(createUserDto.roleId);
    } else {
      userData.roleId = null;
    }

    const createdUser = new this.userModel(userData);
    const savedUser = await createdUser.save();

    const populatedUser = await this.userModel
      .findById(savedUser._id)
      .populate('roleId', 'name')
      .exec();

    const userDto: AdminUserResponseDto = {
      id: populatedUser!._id.toString(),
      email: populatedUser!.email,
      roleId: populatedUser!.roleId
        ? (populatedUser!.roleId as Types.ObjectId).toString()
        : undefined,
      roleName: populatedUser!.roleId
        ? (populatedUser!.roleId as any)?.name || undefined
        : undefined,
      active: populatedUser!.active ?? true,
      createdAt: populatedUser!.createdAt || new Date(),
      updatedAt: populatedUser!.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      userDto,
      `Usuario creado correctamente con id ${userDto.id}`,
      201,
    );
  }

  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<ApiResponseDto<AdminUserResponseDto>> {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // Verificar si el email ya existe en otro usuario
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userModel
        .findOne({ email: updateUserDto.email })
        .exec();
      if (existingUser) {
        throw new ConflictException(
          `El correo electrónico ${updateUserDto.email} ya está registrado`,
        );
      }
    }

    const updateData: any = {};
    if (updateUserDto.email) updateData.email = updateUserDto.email;
    if (updateUserDto.password) updateData.password = updateUserDto.password;
    if (updateUserDto.roleId !== undefined) {
      // Verificar si el rol existe (si se proporciona y no está vacío)
      if (updateUserDto.roleId && updateUserDto.roleId.trim() !== '') {
        const role = await this.roleModel.findById(updateUserDto.roleId).exec();
        if (!role) {
          throw new NotFoundException(
            `Rol con ID ${updateUserDto.roleId} no encontrado`,
          );
        }
        updateData.roleId = new Types.ObjectId(updateUserDto.roleId);
      } else {
        updateData.roleId = null;
      }
    }
    if (updateUserDto.active !== undefined) updateData.active = updateUserDto.active;

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('roleId', 'name')
      .exec();

    if (!updatedUser) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const userDto: AdminUserResponseDto = {
      id: updatedUser._id.toString(),
      email: updatedUser.email,
      roleId: updatedUser.roleId
        ? (updatedUser.roleId as Types.ObjectId).toString()
        : undefined,
      roleName: updatedUser.roleId
        ? (updatedUser.roleId as any)?.name || undefined
        : undefined,
      active: updatedUser.active ?? true,
      createdAt: updatedUser.createdAt || new Date(),
      updatedAt: updatedUser.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      userDto,
      `Usuario actualizado correctamente con id ${id}`,
      200,
    );
  }

  /**
   * Elimina un usuario del sistema
   * 
   * @param id - ID del usuario a eliminar
   * @param currentUserId - ID del usuario autenticado que realiza la acción
   * @returns ApiResponse con mensaje de éxito
   * @throws NotFoundException si el usuario no existe
   * @throws ForbiddenException si el usuario intenta eliminarse a sí mismo
   */
  async deleteUser(id: string, currentUserId: string): Promise<ApiResponseDto<void>> {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    // Prevenir que un usuario se elimine a sí mismo
    if (user._id.toString() === currentUserId) {
      throw new ForbiddenException('No puedes eliminar tu propia cuenta');
    }

    await this.userModel.findByIdAndDelete(id).exec();

    return ApiResponseDto.success(
      undefined,
      `Usuario eliminado correctamente con id ${id}`,
      200,
    );
  }
}

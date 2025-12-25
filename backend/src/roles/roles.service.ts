import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from '../models/role.schema';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { RoleResponseDto } from '../dto/role-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) {}

  async getAllRoles(
    page?: number,
    size?: number,
  ): Promise<ApiResponseWithCountDto<RoleResponseDto[]>> {
    const skip = page && size ? (page - 1) * size : 0;
    const limit = size || undefined;

    const query = this.roleModel.find();

    if (limit) {
      query.limit(limit).skip(skip);
    }

    const [data, count] = await Promise.all([
      query.exec(),
      this.roleModel.countDocuments(),
    ]);

    const roles: RoleResponseDto[] = data.map((role) => ({
      id: role._id.toString(),
      name: role.name,
      description: role.description,
      permissions: role.permissions || [],
      active: role.active ?? true,
      createdAt: role.createdAt || new Date(),
      updatedAt: role.updatedAt || new Date(),
    }));

    return ApiResponseWithCountDto.success(
      roles,
      count,
      `Roles obtenidos correctamente. Total de registros: ${count}`,
      200,
    );
  }

  async getRoleById(id: string): Promise<ApiResponseDto<RoleResponseDto>> {
    const role = await this.roleModel.findById(id).exec();

    if (!role) {
      throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    }

    const roleDto: RoleResponseDto = {
      id: role._id.toString(),
      name: role.name,
      description: role.description,
      permissions: role.permissions || [],
      active: role.active ?? true,
      createdAt: role.createdAt || new Date(),
      updatedAt: role.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      roleDto,
      `Rol obtenido correctamente con id ${id}`,
      200,
    );
  }

  async createRole(
    createRoleDto: CreateRoleDto,
  ): Promise<ApiResponseDto<RoleResponseDto>> {
    // Verificar si el nombre del rol ya existe
    const existingRole = await this.roleModel
      .findOne({ name: createRoleDto.name })
      .exec();
    if (existingRole) {
      throw new ConflictException(
        `El rol con nombre ${createRoleDto.name} ya existe`,
      );
    }

    const createdRole = new this.roleModel({
      name: createRoleDto.name,
      description: createRoleDto.description,
      permissions: createRoleDto.permissions || [],
      active: createRoleDto.active ?? true,
    });

    const savedRole = await createdRole.save();

    const roleDto: RoleResponseDto = {
      id: savedRole._id.toString(),
      name: savedRole.name,
      description: savedRole.description,
      permissions: savedRole.permissions || [],
      active: savedRole.active ?? true,
      createdAt: savedRole.createdAt || new Date(),
      updatedAt: savedRole.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      roleDto,
      `Rol creado correctamente con id ${roleDto.id}`,
      201,
    );
  }

  async updateRole(
    id: string,
    updateRoleDto: UpdateRoleDto,
  ): Promise<ApiResponseDto<RoleResponseDto>> {
    const role = await this.roleModel.findById(id).exec();

    if (!role) {
      throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    }

    // Verificar si el nombre del rol ya existe en otro rol
    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existingRole = await this.roleModel
        .findOne({ name: updateRoleDto.name })
        .exec();
      if (existingRole) {
        throw new ConflictException(
          `El rol con nombre ${updateRoleDto.name} ya existe`,
        );
      }
    }

    const updateData: any = {};
    if (updateRoleDto.name) updateData.name = updateRoleDto.name;
    if (updateRoleDto.description !== undefined)
      updateData.description = updateRoleDto.description;
    if (updateRoleDto.permissions !== undefined)
      updateData.permissions = updateRoleDto.permissions;
    if (updateRoleDto.active !== undefined) updateData.active = updateRoleDto.active;

    const updatedRole = await this.roleModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedRole) {
      throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    }

    const roleDto: RoleResponseDto = {
      id: updatedRole._id.toString(),
      name: updatedRole.name,
      description: updatedRole.description,
      permissions: updatedRole.permissions || [],
      active: updatedRole.active ?? true,
      createdAt: updatedRole.createdAt || new Date(),
      updatedAt: updatedRole.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      roleDto,
      `Rol actualizado correctamente con id ${id}`,
      200,
    );
  }

  async deleteRole(id: string): Promise<ApiResponseDto<null>> {
    const role = await this.roleModel.findById(id).exec();

    if (!role) {
      throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    }

    await this.roleModel.findByIdAndDelete(id).exec();

    return ApiResponseDto.success(
      null,
      `Rol eliminado correctamente con id ${id}`,
      200,
    );
  }
}

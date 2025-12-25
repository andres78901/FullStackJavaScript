import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission, PermissionDocument } from '../models/permission.schema';
import { CreatePermissionDto } from '../dto/create-permission.dto';
import { UpdatePermissionDto } from '../dto/update-permission.dto';
import { PermissionResponseDto } from '../dto/permission-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';

/**
 * Servicio para la gestión de permisos
 */
@Injectable()
export class PermissionsService {
  constructor(
    @InjectModel(Permission.name)
    private permissionModel: Model<PermissionDocument>,
  ) {}

  /**
   * Obtiene todos los permisos del sistema
   * 
   * @param page - Número de página (opcional)
   * @param size - Tamaño de página (opcional)
   * @returns Lista de permisos con conteo total
   */
  async getAllPermissions(
    page?: number,
    size?: number,
  ): Promise<ApiResponseWithCountDto<PermissionResponseDto[]>> {
    const skip = page && size ? (page - 1) * size : 0;
    const limit = size || undefined;

    const query = this.permissionModel.find();

    if (limit) {
      query.limit(limit).skip(skip);
    }

    // Ordenar por nombre alfabéticamente
    query.sort({ name: 1 });

    const [data, count] = await Promise.all([
      query.exec(),
      this.permissionModel.countDocuments(),
    ]);

    const permissions: PermissionResponseDto[] = data.map((permission) => ({
      id: permission._id.toString(),
      name: permission.name,
      description: permission.description,
      active: permission.active ?? true,
      createdAt: permission.createdAt || new Date(),
      updatedAt: permission.updatedAt || new Date(),
    }));

    return ApiResponseWithCountDto.success(
      permissions,
      count,
      `Permisos obtenidos correctamente. Total de registros: ${count}`,
      200,
    );
  }

  /**
   * Obtiene un permiso por su ID
   * 
   * @param id - ID del permiso
   * @returns Datos del permiso
   * @throws NotFoundException si el permiso no existe
   */
  async getPermissionById(
    id: string,
  ): Promise<ApiResponseDto<PermissionResponseDto>> {
    const permission = await this.permissionModel.findById(id).exec();

    if (!permission) {
      throw new NotFoundException(`Permiso con ID ${id} no encontrado`);
    }

    const permissionDto: PermissionResponseDto = {
      id: permission._id.toString(),
      name: permission.name,
      description: permission.description,
      active: permission.active ?? true,
      createdAt: permission.createdAt || new Date(),
      updatedAt: permission.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      permissionDto,
      `Permiso obtenido correctamente con id ${id}`,
      200,
    );
  }

  /**
   * Crea un nuevo permiso
   * 
   * @param createPermissionDto - Datos del permiso a crear
   * @returns Datos del permiso creado
   * @throws ConflictException si el permiso ya existe
   */
  async createPermission(
    createPermissionDto: CreatePermissionDto,
  ): Promise<ApiResponseDto<PermissionResponseDto>> {
    // Verificar si el permiso ya existe
    const existingPermission = await this.permissionModel
      .findOne({ name: createPermissionDto.name })
      .exec();
    if (existingPermission) {
      throw new ConflictException(
        `El permiso con nombre ${createPermissionDto.name} ya existe`,
      );
    }

    const createdPermission = new this.permissionModel({
      name: createPermissionDto.name,
      description: createPermissionDto.description,
      active: createPermissionDto.active ?? true,
    });

    const savedPermission = await createdPermission.save();

    const permissionDto: PermissionResponseDto = {
      id: savedPermission._id.toString(),
      name: savedPermission.name,
      description: savedPermission.description,
      active: savedPermission.active ?? true,
      createdAt: savedPermission.createdAt || new Date(),
      updatedAt: savedPermission.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      permissionDto,
      `Permiso creado correctamente con id ${permissionDto.id}`,
      201,
    );
  }

  /**
   * Actualiza un permiso existente
   * 
   * @param id - ID del permiso a actualizar
   * @param updatePermissionDto - Datos a actualizar
   * @returns Datos del permiso actualizado
   * @throws NotFoundException si el permiso no existe
   * @throws ConflictException si el nombre ya existe en otro permiso
   */
  async updatePermission(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<ApiResponseDto<PermissionResponseDto>> {
    const permission = await this.permissionModel.findById(id).exec();

    if (!permission) {
      throw new NotFoundException(`Permiso con ID ${id} no encontrado`);
    }

    // Verificar si el nombre ya existe en otro permiso
    if (updatePermissionDto.name && updatePermissionDto.name !== permission.name) {
      const existingPermission = await this.permissionModel
        .findOne({ name: updatePermissionDto.name })
        .exec();
      if (existingPermission) {
        throw new ConflictException(
          `El permiso con nombre ${updatePermissionDto.name} ya existe`,
        );
      }
    }

    const updateData: any = {};
    if (updatePermissionDto.name) updateData.name = updatePermissionDto.name;
    if (updatePermissionDto.description !== undefined)
      updateData.description = updatePermissionDto.description;
    if (updatePermissionDto.active !== undefined)
      updateData.active = updatePermissionDto.active;

    const updatedPermission = await this.permissionModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedPermission) {
      throw new NotFoundException(`Permiso con ID ${id} no encontrado`);
    }

    const permissionDto: PermissionResponseDto = {
      id: updatedPermission._id.toString(),
      name: updatedPermission.name,
      description: updatedPermission.description,
      active: updatedPermission.active ?? true,
      createdAt: updatedPermission.createdAt || new Date(),
      updatedAt: updatedPermission.updatedAt || new Date(),
    };

    return ApiResponseDto.success(
      permissionDto,
      `Permiso actualizado correctamente con id ${id}`,
      200,
    );
  }

  /**
   * Elimina un permiso del sistema
   * 
   * @param id - ID del permiso a eliminar
   * @returns ApiResponse con mensaje de éxito
   * @throws NotFoundException si el permiso no existe
   */
  async deletePermission(id: string): Promise<ApiResponseDto<void>> {
    const permission = await this.permissionModel.findById(id).exec();

    if (!permission) {
      throw new NotFoundException(`Permiso con ID ${id} no encontrado`);
    }

    await this.permissionModel.findByIdAndDelete(id).exec();

    return ApiResponseDto.success(
      undefined,
      `Permiso eliminado correctamente con id ${id}`,
      200,
    );
  }
}

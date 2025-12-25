import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateExampleDto } from '../dto/create-example.dto';
import { UpdateExampleDto } from '../dto/update-example.dto';
import { Example, ExampleDocument } from '../models/example.schema';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';

@Injectable()
export class AppService {
  constructor(
    @InjectModel(Example.name) private exampleModel: Model<ExampleDocument>,
  ) {}

  async getResource(
    userId: string,
    canViewAll: boolean = false,
  ): Promise<ApiResponseWithCountDto<Example[]>> {
    let data;
    let count;

    if (canViewAll) {
      // Si el usuario tiene permiso para ver todos, no filtrar por userId
      data = await this.exampleModel.find().exec();
      count = await this.exampleModel.countDocuments();
    } else {
      // Filtrar solo los recursos del usuario
      const userObjectId = new Types.ObjectId(userId);
      data = await this.exampleModel.find({ userId: userObjectId }).exec();
      count = await this.exampleModel.countDocuments({ userId: userObjectId });
    }

    return ApiResponseWithCountDto.success(
      data,
      count,
      canViewAll
        ? `Todos los recursos obtenidos correctamente. Total de registros: ${count}`
        : `Recursos obtenidos correctamente para el usuario con id ${userId}. Total de registros: ${count}`,
      200,
    );
  }

  async createResource(
    createDto: CreateExampleDto,
    userId: string,
  ): Promise<ApiResponseDto<Example>> {
    const userObjectId = new Types.ObjectId(userId);
    const createdExample = new this.exampleModel({
      ...createDto,
      userId: userObjectId,
    });
    const data = await createdExample.save();
    return ApiResponseDto.success(
      data,
      `Recurso creado correctamente con id ${data._id.toString()} para el usuario con id ${userId}`,
      201,
    );
  }

  async updateResource(
    id: string,
    updateDto: CreateExampleDto,
    userId: string,
    canUpdateAll: boolean = false,
  ): Promise<ApiResponseDto<Example>> {
    const resource = await this.exampleModel.findById(id).exec();

    if (!resource) {
      throw new NotFoundException(
        `Recurso con ID ${id} no encontrado`,
      );
    }

    // Verificar que el recurso pertenezca al usuario autenticado (a menos que tenga permiso para actualizar todos)
    if (!canUpdateAll && resource.userId.toString() !== userId) {
      throw new ForbiddenException(
        `No tienes permiso para actualizar el recurso con ID ${id}. Este recurso pertenece a otro usuario.`,
      );
    }

    // Si puede actualizar todos, mantener el userId original del recurso
    const updateData = canUpdateAll
      ? { ...updateDto }
      : { ...updateDto, userId: new Types.ObjectId(userId) };

    const updatedExample = await this.exampleModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedExample) {
      throw new NotFoundException(
        `Recurso con ID ${id} no encontrado`,
      );
    }

    return ApiResponseDto.success(
      updatedExample,
      canUpdateAll
        ? `Recurso actualizado correctamente con id ${id} (modo administrador)`
        : `Recurso actualizado correctamente con id ${id} para el usuario con id ${userId}`,
      200,
    );
  }

  async patchResource(
    id: string,
    updateDto: UpdateExampleDto,
    userId: string,
    canUpdateAll: boolean = false,
  ): Promise<ApiResponseDto<Example>> {
    const resource = await this.exampleModel.findById(id).exec();

    if (!resource) {
      throw new NotFoundException(
        `Recurso con ID ${id} no encontrado`,
      );
    }

    // Verificar que el recurso pertenezca al usuario autenticado (a menos que tenga permiso para actualizar todos)
    if (!canUpdateAll && resource.userId.toString() !== userId) {
      throw new ForbiddenException(
        `No tienes permiso para actualizar el recurso con ID ${id}. Este recurso pertenece a otro usuario.`,
      );
    }

    const patchedExample = await this.exampleModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();

    if (!patchedExample) {
      throw new NotFoundException(
        `Recurso con ID ${id} no encontrado`,
      );
    }

    return ApiResponseDto.success(
      patchedExample,
      canUpdateAll
        ? `Recurso actualizado parcialmente correctamente con id ${id} (modo administrador)`
        : `Recurso actualizado parcialmente correctamente con id ${id} para el usuario con id ${userId}`,
      200,
    );
  }

  async deleteResource(
    id: string,
    userId: string,
    canDeleteAll: boolean = false,
  ): Promise<ApiResponseDto<null>> {
    const resource = await this.exampleModel.findById(id).exec();

    if (!resource) {
      throw new NotFoundException(
        `Recurso con ID ${id} no encontrado`,
      );
    }

    // Verificar que el recurso pertenezca al usuario autenticado (a menos que tenga permiso para eliminar todos)
    if (!canDeleteAll && resource.userId.toString() !== userId) {
      throw new ForbiddenException(
        `No tienes permiso para eliminar el recurso con ID ${id}. Este recurso pertenece a otro usuario.`,
      );
    }

    await this.exampleModel.findByIdAndDelete(id).exec();

    return ApiResponseDto.success(
      null,
      canDeleteAll
        ? `Recurso eliminado correctamente con id ${id} (modo administrador)`
        : `Recurso eliminado correctamente con id ${id} para el usuario con id ${userId}`,
      200,
    );
  }
}

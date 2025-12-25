import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AppService } from '../services/app.service';
import { CreateExampleDto } from '../dto/create-example.dto';
import { UpdateExampleDto } from '../dto/update-example.dto';
import { Example } from '../models/example.schema';
import { ApiResponseDto } from '../dto/api-response.dto';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard, RequirePermissions } from '../auth/guards/permissions.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserDocument } from '../models/user.schema';
import { UserWithPermissions } from '../auth/strategies/jwt.strategy';

@ApiTags('app')
@Controller()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'GET - Get all resources',
    description:
      'GET method to retrieve all resources from MongoDB filtered by authenticated user with total count',
  })
  @ApiResponse({
    status: 200,
    description: 'Resources retrieved successfully with total count',
    type: ApiResponseWithCountDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async getResource(
    @CurrentUser() user: User,
  ): Promise<ApiResponseWithCountDto<Example[]>> {
    const userDocument = user as UserDocument;
    const userWithPermissions = user as UserWithPermissions;
    const userId = userDocument._id.toString();
    
    // Verificar si el usuario tiene permiso para ver todos los recursos
    const canViewAll = userWithPermissions.permissions?.includes('resources.read.all') || false;
    
    return await this.appService.getResource(userId, canViewAll);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions('resources.create')
  @ApiOperation({
    summary: 'POST - Create resource',
    description:
      'POST method to create a new resource in MongoDB associated with the authenticated user',
  })
  @ApiBody({ type: CreateExampleDto })
  @ApiResponse({
    status: 201,
    description: 'Resource created successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  async createResource(
    @Body() createDto: CreateExampleDto,
    @CurrentUser() user: User,
  ): Promise<ApiResponseDto<Example>> {
    const userDocument = user as UserDocument;
    const userId = userDocument._id.toString();
    return await this.appService.createResource(createDto, userId);
  }

  @Put(':id')
  @RequirePermissions('resources.update')
  @ApiOperation({
    summary: 'PUT - Update resource completely',
    description:
      'PUT method to update a resource completely in MongoDB (replaces all fields). Only updates resources owned by the authenticated user.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the resource to update',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: CreateExampleDto })
  @ApiResponse({
    status: 200,
    description: 'Resource updated successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permiso para actualizar este recurso',
    type: ApiResponseDto,
  })
  async updateResource(
    @Param('id') id: string,
    @Body() updateDto: CreateExampleDto,
    @CurrentUser() user: User,
  ): Promise<ApiResponseDto<Example>> {
    const userDocument = user as UserDocument;
    const userWithPermissions = user as UserWithPermissions;
    const userId = userDocument._id.toString();
    
    // Verificar si el usuario tiene permiso para actualizar todos los recursos
    const canUpdateAll = userWithPermissions.permissions?.includes('resources.update.all') || false;
    
    return await this.appService.updateResource(id, updateDto, userId, canUpdateAll);
  }

  @Patch(':id')
  @RequirePermissions('resources.update')
  @ApiOperation({
    summary: 'PATCH - Update resource partially',
    description:
      'PATCH method to update a resource partially in MongoDB (only sent fields). Only updates resources owned by the authenticated user.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the resource to update',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({ type: UpdateExampleDto })
  @ApiResponse({
    status: 200,
    description: 'Resource partially updated successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permiso para actualizar este recurso',
    type: ApiResponseDto,
  })
  async patchResource(
    @Param('id') id: string,
    @Body() updateDto: UpdateExampleDto,
    @CurrentUser() user: User,
  ): Promise<ApiResponseDto<Example>> {
    const userDocument = user as UserDocument;
    const userWithPermissions = user as UserWithPermissions;
    const userId = userDocument._id.toString();
    
    // Verificar si el usuario tiene permiso para actualizar todos los recursos
    const canUpdateAll = userWithPermissions.permissions?.includes('resources.update.all') || false;
    
    return await this.appService.patchResource(id, updateDto, userId, canUpdateAll);
  }

  @Delete(':id')
  @RequirePermissions('resources.delete')
  @ApiOperation({
    summary: 'DELETE - Delete resource',
    description:
      'DELETE method to delete a resource from MongoDB. Only deletes resources owned by the authenticated user.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the resource to delete',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Resource deleted successfully',
    type: ApiResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'No tienes permiso para eliminar este recurso',
    type: ApiResponseDto,
  })
  async deleteResource(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ): Promise<ApiResponseDto<null>> {
    const userDocument = user as UserDocument;
    const userWithPermissions = user as UserWithPermissions;
    const userId = userDocument._id.toString();
    
    // Verificar si el usuario tiene permiso para eliminar todos los recursos
    const canDeleteAll = userWithPermissions.permissions?.includes('resources.delete.all') || false;
    
    return await this.appService.deleteResource(id, userId, canDeleteAll);
  }
}

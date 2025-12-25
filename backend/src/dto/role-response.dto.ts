import { ApiProperty } from '@nestjs/swagger';

export class RoleResponseDto {
  @ApiProperty({ description: 'ID del rol', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ description: 'Nombre del rol', example: 'Administrador' })
  name: string;

  @ApiProperty({
    description: 'Descripción del rol',
    example: 'Rol con permisos completos del sistema',
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Lista de permisos del rol',
    example: ['users.create', 'users.read', 'users.update', 'users.delete'],
  })
  permissions: string[];

  @ApiProperty({ description: 'Estado activo', example: true })
  active: boolean;

  @ApiProperty({ description: 'Fecha de creación', example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Fecha de actualización', example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}

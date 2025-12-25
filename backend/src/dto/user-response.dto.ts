import { ApiProperty } from '@nestjs/swagger';

export class AdminUserResponseDto {
  @ApiProperty({ description: 'ID del usuario', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ description: 'Email del usuario', example: 'usuario@example.com' })
  email: string;

  @ApiProperty({
    description: 'ID del rol asignado',
    example: '507f1f77bcf86cd799439011',
    required: false,
  })
  roleId?: string;

  @ApiProperty({
    description: 'Nombre del rol asignado',
    example: 'Administrador',
    required: false,
  })
  roleName?: string;

  @ApiProperty({ description: 'Estado activo', example: true })
  active: boolean;

  @ApiProperty({ description: 'Fecha de creación', example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Fecha de actualización', example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;
}

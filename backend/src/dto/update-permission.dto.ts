import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO para actualizar un permiso existente
 */
export class UpdatePermissionDto {
  @ApiPropertyOptional({
    description: 'Nombre único del permiso (formato: entidad.accion, ej: users.read)',
    example: 'users.read',
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Descripción del permiso',
    example: 'Permite leer/visualizar usuarios',
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Indica si el permiso está activo',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  active?: boolean;
}

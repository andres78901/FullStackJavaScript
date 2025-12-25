import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateExampleDto {
  @ApiProperty({
    description: 'Nombre del ejemplo',
    example: 'Ejemplo Actualizado',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Descripción del ejemplo',
    example: 'Descripción actualizada',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}

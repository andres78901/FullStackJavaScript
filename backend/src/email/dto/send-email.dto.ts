import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, IsOptional } from 'class-validator';

/**
 * DTO para enviar un email
 */
export class SendEmailDto {
  @ApiProperty({
    description: 'Email del destinatario',
    example: 'usuario@example.com',
  })
  @IsEmail({}, { message: 'El email del destinatario debe ser válido' })
  @IsNotEmpty({ message: 'El email del destinatario es requerido' })
  to: string;

  @ApiProperty({
    description: 'Asunto del email',
    example: 'Notificación importante',
  })
  @IsString({ message: 'El asunto debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El asunto es requerido' })
  subject: string;

  @ApiProperty({
    description: 'Contenido del email (texto plano o HTML)',
    example: 'Este es el contenido del mensaje',
  })
  @IsString({ message: 'El contenido debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El contenido es requerido' })
  text: string;

  @ApiProperty({
    description: 'Contenido HTML del email (opcional)',
    example: '<h1>Mensaje importante</h1><p>Este es el contenido HTML</p>',
    required: false,
  })
  @IsString({ message: 'El contenido HTML debe ser una cadena de texto' })
  @IsOptional()
  html?: string;
}

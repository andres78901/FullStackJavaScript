import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { EmailService } from './email.service';
import { SendEmailDto } from './dto/send-email.dto';
import { EmailResponseDto } from './dto/email-response.dto';
import { ApiResponseDto } from '../dto/api-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard, RequirePermissions } from '../auth/guards/permissions.guard';

/**
 * Controlador para el envío de emails
 * 
 * Solo accesible para usuarios con el permiso "email.send"
 */
@ApiTags('email')
@Controller('email')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('email.send')
@ApiBearerAuth()
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  /**
   * Envía un email usando la cuenta genérica configurada
   * 
   * @summary Envía un email
   * @remarks
   * Este endpoint permite enviar emails a cualquier destinatario.
   * Solo está disponible para usuarios con el permiso "email.send".
   * Utiliza una cuenta genérica configurada mediante variables de entorno.
   * 
   * Variables de entorno requeridas:
   * - SMTP_HOST: Servidor SMTP (ej: smtp.gmail.com)
   * - SMTP_PORT: Puerto SMTP (ej: 587)
   * - SMTP_SECURE: true para puerto 465, false para otros
   * - SMTP_USER: Usuario de la cuenta genérica
   * - SMTP_PASSWORD: Contraseña de la cuenta genérica
   * - SMTP_FROM: Email del remitente (opcional, usa SMTP_USER si no se proporciona)
   * 
   * @param sendEmailDto - Datos del email a enviar (destinatario, asunto, contenido)
   * @returns ApiResponse con información del resultado del envío
   * 
   * @response 200 Email enviado exitosamente.
   * @response 400 Error de validación o al enviar el email.
   * @response 403 No autorizado. Se requiere el permiso "email.send" para enviar emails.
   * @response 401 No autenticado. Token JWT inválido o ausente.
   * @response 500 Error interno del servidor.
   * 
   * @example
   * 🔹 Ejemplo de éxito:
   * {
   *   "success": true,
   *   "message": "Email enviado correctamente",
   *   "data": {
   *     "messageId": "<message-id@mail.example.com>",
   *     "accepted": ["usuario@example.com"],
   *     "rejected": [],
   *     "pending": [],
   *     "response": "250 2.0.0 OK"
   *   },
   *   "code": 200
   * }
   * 
   * 🔹 Ejemplo de error:
   * {
   *   "success": false,
   *   "message": "Error al enviar el email: Invalid recipient",
   *   "data": null,
   *   "code": 400
   * }
   */
  @Post('send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Envía un email',
    description:
      'Envía un email a un destinatario utilizando la cuenta genérica configurada. Requiere el permiso "email.send".',
  })
  @ApiBody({ type: SendEmailDto })
  @ApiResponse({
    status: 200,
    description: 'Email enviado exitosamente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación o al enviar el email',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description:
      'No autorizado. Se requiere el permiso "email.send" para enviar emails',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autenticado. Token JWT inválido o ausente',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno del servidor',
    type: ApiResponseDto,
  })
  async sendEmail(
    @Body() sendEmailDto: SendEmailDto,
  ): Promise<ApiResponseDto<EmailResponseDto>> {
    const result = await this.emailService.sendEmail(sendEmailDto);
    return ApiResponseDto.success(
      result,
      'Email enviado correctamente',
      200,
    );
  }
}

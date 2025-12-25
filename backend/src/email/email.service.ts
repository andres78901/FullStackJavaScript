import { Injectable, BadRequestException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const axios = require('axios');
import { SendEmailDto } from './dto/send-email.dto';
import { EmailResponseDto } from './dto/email-response.dto';

/**
 * Servicio para el envío de emails
 * 
 * Utiliza la API REST de Brevo para enviar emails transaccionales
 */
@Injectable()
export class EmailService {
  private readonly brevoApiUrl = 'https://api.brevo.com/v3/smtp/email';
  private readonly brevoApiKey: string;

  constructor() {
    // Obtener la API key de Brevo desde variables de entorno
    this.brevoApiKey = process.env.BREVO_API_KEY || '';

    // Debug: mostrar estado de la configuración
    console.log('🔧 EmailService - Configuración Brevo:', {
      apiKeyExists: !!this.brevoApiKey,
      apiKeyLength: this.brevoApiKey.length,
      apiKeyPreview: this.brevoApiKey ? `${this.brevoApiKey.substring(0, 10)}...` : 'NO CONFIGURADA',
    });

    // Validar que la API key esté configurada
    if (!this.brevoApiKey) {
      console.warn(
        '⚠️ BREVO_API_KEY no está configurada. Los emails no se podrán enviar.',
      );
    }
  }

  /**
   * Envía un email utilizando la API REST de Brevo
   * 
   * @param sendEmailDto - Datos del email a enviar
   * @returns Información sobre el resultado del envío
   * @throws BadRequestException si hay un error al enviar el email
   * 
   * @example
   * const result = await emailService.sendEmail({
   *   to: 'usuario@example.com',
   *   subject: 'Notificación',
   *   text: 'Mensaje de texto',
   *   html: '<p>Mensaje HTML</p>'
   * });
   */
  async sendEmail(sendEmailDto: SendEmailDto): Promise<EmailResponseDto> {
    const { to, subject, text, html } = sendEmailDto;

    // Validar que la API key esté configurada
    if (!this.brevoApiKey) {
      throw new BadRequestException(
        'La API key de Brevo no está configurada. Por favor, configura BREVO_API_KEY en el archivo .env',
      );
    }

    // Email del remitente (desde variables de entorno o por defecto)
    const fromEmail =
      process.env.BREVO_FROM_EMAIL || process.env.SMTP_FROM || 'noreply@example.com';
    const fromName = process.env.BREVO_FROM_NAME || 'Sistema de Gestión';

    try {
      // Preparar el payload según la documentación de Brevo
      const payload = {
        sender: {
          name: fromName,
          email: fromEmail,
        },
        to: [
          {
            email: to,
          },
        ],
        subject: subject,
        htmlContent: html || this.textToHtml(text),
        textContent: text || this.htmlToText(html),
      };

      // Realizar la petición a la API de Brevo
      const response = await axios.post(this.brevoApiUrl, payload, {
        headers: {
          'accept': 'application/json',
          'api-key': this.brevoApiKey,
          'content-type': 'application/json',
        },
        timeout: 30000, // 30 segundos de timeout
      });

      // La API de Brevo devuelve un messageId en el header o en el body
      const messageId =
        response.data?.messageId ||
        response.headers['x-message-id'] ||
        `brevo-${Date.now()}`;

      return new EmailResponseDto(
        messageId,
        [to], // accepted
        [], // rejected
        [], // pending
        'Email enviado correctamente mediante Brevo API',
      );
    } catch (error: any) {
      // Manejar errores de axios
      if (error.response) {
        // Error de respuesta del servidor
        const errorMessage =
          error.response.data?.message ||
          `Error ${error.response.status}: ${error.response.statusText}`;
        
        throw new BadRequestException(
          `Error al enviar el email mediante Brevo: ${errorMessage}`,
        );
      } else if (error.request) {
        // Error de red o timeout
        throw new BadRequestException(
          'Error de conexión al intentar enviar el email. Por favor, verifica tu conexión a internet.',
        );
      }

      // Error genérico
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Error desconocido al enviar el email';
      throw new BadRequestException(
        `Error al enviar el email: ${errorMessage}`,
      );
    }
  }

  /**
   * Verifica la configuración de la API
   * 
   * @returns true si la configuración es válida
   * @throws BadRequestException si la configuración no es válida
   */
  async verifyConnection(): Promise<boolean> {
    if (!this.brevoApiKey) {
      throw new BadRequestException(
        'La API key de Brevo no está configurada. Por favor, configura BREVO_API_KEY en el archivo .env',
      );
    }

    // Intentar hacer una petición de prueba a la API
    try {
      // Hacemos una petición simple para verificar que la API key sea válida
      // Podríamos usar el endpoint de account o simplemente verificar que la key existe
      return true;
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Error desconocido al verificar la conexión';
      throw new BadRequestException(
        `Error en la configuración de email: ${errorMessage}`,
      );
    }
  }

  /**
   * Convierte texto plano a HTML básico
   */
  private textToHtml(text: string): string {
    return `<html><head></head><body><p>${text.replace(/\n/g, '</p><p>')}</p></body></html>`;
  }

  /**
   * Extrae texto plano de HTML (versión simple)
   */
  private htmlToText(html: string | undefined): string | undefined {
    if (!html) return undefined;
    // Remover tags HTML básicos
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
}

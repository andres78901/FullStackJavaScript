import apiClient from '../config/axios';

/**
 * Interfaz para enviar un email
 */
export interface SendEmailData {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Interfaz para la respuesta del envío de email
 */
export interface EmailResponse {
  messageId: string;
  accepted: string[];
  rejected: string[];
  pending: string[];
  response: string;
}

/**
 * Interfaz para la respuesta de la API
 */
export interface ApiResponse<T> {
  data: T;
  message: string;
  code: number;
}

/**
 * Servicio para el envío de emails
 */
export const emailService = {
  /**
   * Envía un email
   * @param emailData - Datos del email a enviar
   * @returns Respuesta con información del envío
   */
  async sendEmail(emailData: SendEmailData): Promise<ApiResponse<EmailResponse>> {
    const response = await apiClient.post<ApiResponse<EmailResponse>>(
      '/email/send',
      emailData
    );
    return response.data;
  },
};

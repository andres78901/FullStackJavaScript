import { useState } from 'react';
import { emailService, SendEmailData } from '../../services/emailService';
import Swal from 'sweetalert2';

export function useEmailSender() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<SendEmailData>({
    to: '',
    subject: '',
    text: '',
    html: '',
  });

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);

      const response = await emailService.sendEmail(formData);
      const message = response.message || 'Email enviado correctamente';

      await Swal.fire({
        icon: 'success',
        title: '¡Enviado!',
        text: message,
        confirmButtonColor: '#3B82F6',
        timer: 2000,
        showConfirmButton: true,
      });

      // Limpiar formulario después del envío exitoso
      setFormData({
        to: '',
        subject: '',
        text: '',
        html: '',
      });
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || 'Error al enviar el email';
      setError(errorMessage);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#EF4444',
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    formData,
    setFormData,
    sendEmail,
    setError,
  };
}

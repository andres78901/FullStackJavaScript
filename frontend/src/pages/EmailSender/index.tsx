import { useState } from 'react';
import EmailSenderView from './EmailSenderView';
import { useEmailSender } from './useEmailSender';

export default function EmailSender() {
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const emailSender = useEmailSender();

  return (
    <EmailSenderView
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
      loading={emailSender.loading}
      error={emailSender.error}
      formData={emailSender.formData}
      setFormData={emailSender.setFormData}
      sendEmail={emailSender.sendEmail}
      setError={emailSender.setError}
    />
  );
}

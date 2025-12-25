# 📧 Configurar Remitente (Sender) en Brevo

## 📝 ¿Qué es un Sender?

Un "sender" es el remitente verificado desde el cual se enviarán los emails. Brevo requiere que verifiques el email remitente antes de poder enviar emails desde él.

## 🔧 Pasos para Configurar el Sender

### Opción 1: Usar el Dashboard de Brevo (Recomendado)

1. Ve a tu cuenta de Brevo: https://app.brevo.com
2. Navega a: **Settings** → **Senders**
3. Haz clic en **Add a sender**
4. Ingresa:
   - **Email**: El email que usarás como remitente
   - **Name**: Nombre que aparecerá como remitente
5. Verifica el email siguiendo las instrucciones que Brevo te enviará

### Opción 2: Usar la API (Como el comando curl que proporcionaste)

El comando que proporcionaste crea un sender usando la API:

```bash
curl -X POST https://api.brevo.com/v3/senders \
     -H "api-key: YOUR_BREVO_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
  "email": "support@example.com",
  "name": "Support Team"
}'
```

**Nota**: Cambia `support@example.com` por el email real que quieres usar.

## ⚙️ Actualizar la Configuración en el Proyecto

Una vez que tengas el sender verificado, actualiza el archivo `.env`:

```env
BREVO_FROM_EMAIL=tu-email-verificado@tudominio.com
BREVO_FROM_NAME=Tu Nombre o Nombre de la Empresa
```

## ✅ Verificar Senders Existentes

Para ver qué senders tienes verificados:

```bash
curl -X GET https://api.brevo.com/v3/senders \
     -H "api-key: YOUR_BREVO_API_KEY"
```

## ⚠️ Importante

1. **El email debe estar verificado** antes de poder enviar emails
2. **Usa un email que controlas** (no un email de ejemplo)
3. **El dominio puede necesitar verificación** si es un dominio personalizado
4. **Actualiza el `.env`** con el email verificado
5. **Reinicia el backend** después de actualizar el `.env`

## 🔍 Verificar Estado del Sender

El sender puede estar en diferentes estados:
- **Pending**: Esperando verificación (Brevo enviará un email de verificación)
- **Active**: Verificado y listo para usar
- **Rejected**: Rechazado (revisa los motivos)

## 📚 Referencias

- [Brevo Senders Documentation](https://developers.brevo.com/reference/createsender)
- [Brevo Dashboard - Senders](https://app.brevo.com/settings/senders)

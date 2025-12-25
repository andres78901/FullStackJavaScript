# 📧 Configuración del Módulo de Email

Este documento explica cómo configurar y usar el módulo de envío de emails.

## 📍 Ubicación del Módulo

### Backend
- **Ruta del endpoint**: `POST /email/send`
- **Archivos principales**:
  - `backend/src/email/email.module.ts` - Módulo principal
  - `backend/src/email/email.service.ts` - Servicio de envío
  - `backend/src/email/email.controller.ts` - Controlador con el endpoint
  - `backend/src/email/dto/` - DTOs de request/response

### Frontend
- **Ruta de acceso**: `/admin/email`
- **Archivos principales**:
  - `frontend/src/pages/EmailSender/` - Componentes de la interfaz
  - `frontend/src/services/emailService.ts` - Servicio para llamar a la API

## 🔐 Seguridad

El módulo está protegido y solo es accesible para usuarios con el permiso **`email.send`**:

- **Backend**: Protegido con `PermissionsGuard` que verifica que el usuario tenga el permiso `email.send`
- **Frontend**: La ruta está protegida con `PermissionRoute` que verifica el permiso antes de mostrar la interfaz
- **Menú**: El elemento del menú solo se muestra si el usuario tiene el permiso `email.send`

**Nota**: Debes asignar el permiso `email.send` al rol correspondiente (ver `CONFIGURACION_PERMISOS_EMAIL.md` para más detalles)

## ⚙️ Configuración

### 1. Instalar dependencias (si aún no está hecho)

```bash
cd backend
npm install nodemailer @types/nodemailer
```

### 2. Configurar variables de entorno

Crear o actualizar el archivo `.env` en la carpeta `backend/`:

```env
# Configuración SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu-email@example.com
SMTP_PASSWORD=tu-contraseña-o-app-password
SMTP_FROM=noreply@example.com
```

### 3. Configuración para Gmail

Si usas Gmail, sigue estos pasos:

1. **Habilitar verificación en dos pasos**:
   - Ve a tu cuenta de Google → Seguridad
   - Activa la verificación en dos pasos

2. **Generar contraseña de aplicación**:
   - Ve a https://myaccount.google.com/apppasswords
   - Selecciona "Correo" y tu dispositivo
   - Genera y copia la contraseña de aplicación

3. **Usar la contraseña de aplicación**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=tu-email@gmail.com
   SMTP_PASSWORD=xxxx xxxx xxxx xxxx  # La contraseña de aplicación generada
   SMTP_FROM=tu-email@gmail.com
   ```

### 4. Otras configuraciones comunes

**Outlook/Hotmail**:
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu-email@outlook.com
SMTP_PASSWORD=tu-contraseña
```

**SendGrid**:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASSWORD=tu-api-key-de-sendgrid
```

## 🚀 Uso

### Desde el Frontend

1. Inicia sesión con un usuario que tenga rol **admin** o **root**
2. En el menú lateral, verás la opción "Enviar Email" (solo visible para admin/root)
3. Completa el formulario:
   - **Destinatario**: Email del receptor
   - **Asunto**: Asunto del email
   - **Mensaje (Texto plano)**: Contenido en texto plano (requerido)
   - **Mensaje HTML**: Contenido HTML (opcional, se usará en lugar del texto si se proporciona)
4. Haz clic en "Enviar Email"

### Desde la API directamente

```bash
curl -X POST http://localhost:3000/email/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_JWT" \
  -d '{
    "to": "destinatario@example.com",
    "subject": "Asunto del email",
    "text": "Contenido en texto plano",
    "html": "<h1>Contenido HTML</h1><p>Opcional</p>"
  }'
```

### Respuesta exitosa

```json
{
  "code": 200,
  "message": "Email enviado correctamente",
  "data": {
    "messageId": "<message-id@mail.example.com>",
    "accepted": ["destinatario@example.com"],
    "rejected": [],
    "pending": [],
    "response": "250 2.0.0 OK"
  }
}
```

## 🔍 Verificación

Para verificar que todo está funcionando:

1. **Verifica que el módulo esté registrado**:
   - El `EmailModule` debe estar importado en `app.module.ts` ✅

2. **Verifica las variables de entorno**:
   - Asegúrate de que el archivo `.env` esté en la carpeta `backend/`
   - Verifica que todas las variables estén configuradas

3. **Verifica el rol del usuario**:
   - Tu usuario debe tener un rol con nombre "admin" o "root" (no sensible a mayúsculas/minúsculas)

4. **Prueba el endpoint**:
   - Puedes usar el frontend en `/admin/email`
   - O probar directamente con curl/Postman

## 🐛 Solución de Problemas

### Error: "Error al enviar el email: Invalid login"

- **Causa**: Credenciales SMTP incorrectas
- **Solución**: Verifica `SMTP_USER` y `SMTP_PASSWORD`
- **Gmail**: Asegúrate de usar una contraseña de aplicación, no tu contraseña normal

### Error: "No tienes permisos de administrador"

- **Causa**: Tu usuario no tiene rol admin o root
- **Solución**: 
  1. Verifica que tu usuario tenga un rol asignado
  2. Verifica que el nombre del rol sea exactamente "admin" o "root" (sin espacios)

### Error: "ECONNREFUSED" o problemas de conexión

- **Causa**: Configuración SMTP incorrecta
- **Solución**: 
  - Verifica `SMTP_HOST` y `SMTP_PORT`
  - Verifica que `SMTP_SECURE` sea correcto (false para puerto 587, true para 465)

### El menú "Enviar Email" no aparece

- **Causa**: Tu usuario no tiene rol admin o root
- **Solución**: Verifica que el nombre del rol en la base de datos sea "admin" o "root"

## 📝 Notas Importantes

- El email siempre se envía desde la cuenta genérica configurada en `SMTP_USER`
- Si `SMTP_FROM` no está configurado, se usará `SMTP_USER` como remitente
- El módulo soporta tanto texto plano como HTML
- Si se proporciona HTML, se usará en lugar del texto plano

# 📧 Módulo de Email

Este módulo proporciona funcionalidad para enviar emails utilizando una cuenta genérica configurada mediante variables de entorno.

## 🔐 Seguridad

Este módulo está protegido y solo es accesible para usuarios con rol **admin** o **root**. 

- **Backend**: El endpoint está protegido con `AdminOrRootGuard` que verifica el rol del usuario
- **Frontend**: La ruta `/admin/email` está protegida con el componente `RoleRoute` que verifica el rol del usuario

## ⚙️ Configuración

Para usar este módulo, debes configurar las siguientes variables de entorno en tu archivo `.env`:

```env
# Configuración SMTP
SMTP_HOST=smtp.gmail.com          # Servidor SMTP (Gmail, Outlook, etc.)
SMTP_PORT=587                     # Puerto SMTP (587 para TLS, 465 para SSL)
SMTP_SECURE=false                 # true para puerto 465 (SSL), false para otros (TLS)
SMTP_USER=tu-email@example.com    # Usuario de la cuenta genérica
SMTP_PASSWORD=tu-contraseña       # Contraseña o app password de la cuenta genérica
SMTP_FROM=noreply@example.com     # Email del remitente (opcional, usa SMTP_USER si no se proporciona)
```

### 🔑 Configuración para Gmail

Si usas Gmail, necesitarás:

1. Habilitar la verificación en dos pasos
2. Generar una "Contraseña de aplicación" desde la configuración de tu cuenta de Google
3. Usar esa contraseña de aplicación como `SMTP_PASSWORD`

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu-email@gmail.com
SMTP_PASSWORD=tu-contraseña-de-aplicación
SMTP_FROM=tu-email@gmail.com
```

## 📝 Uso

### Backend

El endpoint está disponible en:

```
POST /email/send
```

**Headers requeridos:**
```
Authorization: Bearer <token-jwt>
```

**Body:**
```json
{
  "to": "destinatario@example.com",
  "subject": "Asunto del email",
  "text": "Contenido en texto plano",
  "html": "<h1>Contenido HTML</h1>" // Opcional
}
```

**Respuesta exitosa (200):**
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

### Frontend

La interfaz está disponible en la ruta `/admin/email` y solo es visible para usuarios con rol admin o root.

## 🧪 Pruebas

Para probar la configuración, puedes usar el endpoint:

```bash
curl -X POST http://localhost:3000/email/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <tu-token>" \
  -d '{
    "to": "destinatario@example.com",
    "subject": "Prueba",
    "text": "Este es un email de prueba"
  }'
```

## 🔍 Troubleshooting

### Error: "Error al enviar el email"

- Verifica que las credenciales SMTP sean correctas
- Asegúrate de que el puerto y la configuración de seguridad sean correctos
- Para Gmail, verifica que estés usando una contraseña de aplicación, no tu contraseña normal

### Error: "No tienes permisos de administrador"

- Verifica que tu usuario tenga un rol con nombre "admin" o "root"
- Asegúrate de estar autenticado con un token JWT válido

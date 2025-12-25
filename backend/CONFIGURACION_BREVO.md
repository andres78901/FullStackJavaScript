# 📧 Configuración SMTP con Brevo

## ✅ Configuración Aplicada

Las credenciales SMTP han sido actualizadas para usar **Brevo** (anteriormente Sendinblue).

### Credenciales Configuradas:

```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-api-key@smtp-brevo.com
SMTP_PASSWORD=your-smtp-password-here
SMTP_FROM=your-api-key@smtp-brevo.com
```

## 🔄 Reiniciar el Backend

Después de actualizar las credenciales, **debes reiniciar el backend** para que los cambios surtan efecto:

```bash
# Si estás usando npm run dev desde la raíz:
cd /Users/andreslopez/Desktop/DevBackend
npm run dev

# O si inicias el backend por separado:
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run start:dev
```

## ✅ Verificar la Configuración

Una vez que el backend esté corriendo, puedes verificar que la configuración funciona correctamente enviando un email de prueba desde el módulo de envío de emails en el frontend.

## 📚 Información sobre Brevo

- **Servidor SMTP**: `smtp-relay.brevo.com`
- **Puerto**: `587` (TLS)
- **Seguridad**: `false` (se usa STARTTLS automáticamente en el puerto 587)
- **Formato de usuario**: `[API_KEY]@smtp-brevo.com`

## 🔒 Seguridad

- Las credenciales están almacenadas en el archivo `.env` que está en `.gitignore`
- **NUNCA** comites el archivo `.env` al repositorio
- En producción, usa variables de entorno del servidor o un servicio de gestión de secretos

## ⚠️ Notas Importantes

1. **Puerto 587**: Usa STARTTLS para cifrado, por eso `SMTP_SECURE=false`
2. **Usuario SMTP**: El formato es `[API_KEY]@smtp-brevo.com` donde `9e9d1b001` es tu API key
3. **Contraseña SMTP**: Es la contraseña SMTP específica generada en Brevo, diferente a tu contraseña de cuenta

## 🐛 Troubleshooting

Si tienes problemas al enviar emails:

1. **Verifica que el backend esté corriendo** y haya reiniciado después del cambio
2. **Verifica las credenciales** en el archivo `.env`
3. **Revisa los logs del backend** para ver errores específicos
4. **Verifica en Brevo** que la API key SMTP esté activa y tenga permisos de envío

## 📖 Referencias

- [Brevo SMTP Documentation](https://help.brevo.com/hc/en-us/articles/209467485)
- [Nodemailer Documentation](https://nodemailer.com/about/)

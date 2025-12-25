# 📧 Configuración API REST de Brevo

## ✅ Configuración Aplicada

El servicio de email ha sido actualizado para usar la **API REST de Brevo** en lugar de SMTP.

### Cambios Realizados:

1. **EmailService actualizado**: Ahora usa `axios` para hacer peticiones HTTP a la API de Brevo
2. **Variables de entorno actualizadas**: Se cambió de SMTP a API REST

### Variables de Entorno Configuradas:

```env
BREVO_API_KEY=eyJhcGlfa2V5IjoieGtleXNpYi1lZjZkMDE0Y2EwYjE0MWU4MGUxOGFkYTdjMjY3NjUxMDBiYzE0NjEzYTkwOWNmNWQzOTQ4MjJmYjM0NjBmODZhLUVCa2xrYnRDTm50akdRZ3QifQ==
BREVO_FROM_EMAIL=noreply@example.com
BREVO_FROM_NAME=Sistema de Gestión
```

## 📦 Instalación de Dependencias

Antes de usar, instala `axios`:

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm install
```

Esto instalará `axios` que fue agregado a las dependencias.

## 🔄 Reiniciar el Backend

Después de instalar las dependencias, **debes reiniciar el backend**:

```bash
# Si estás usando npm run dev desde la raíz:
cd /Users/andreslopez/Desktop/DevBackend
npm run dev

# O si inicias el backend por separado:
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run start:dev
```

## ⚙️ Configuración Personalizada

Puedes personalizar el email remitente editando el archivo `.env`:

```env
BREVO_FROM_EMAIL=tu-email@tudominio.com
BREVO_FROM_NAME=Tu Nombre o Nombre de la Empresa
```

**Importante**: El email `BREVO_FROM_EMAIL` debe estar verificado en tu cuenta de Brevo.

## ✅ Ventajas de usar la API REST

1. **Más confiable**: No depende de configuración SMTP
2. **Mejor tracking**: Brevo proporciona mejor tracking de emails
3. **Más rápido**: No hay overhead de conexión SMTP
4. **Más fácil de configurar**: Solo necesitas la API key

## 🔍 Verificar Funcionamiento

Una vez que el backend esté corriendo, puedes:

1. Abrir el módulo de envío de emails en el frontend
2. Enviar un email de prueba
3. Verificar en los logs del backend si hay errores

## 🐛 Troubleshooting

### Error: "BREVO_API_KEY no está configurada"

1. Verifica que el archivo `.env` existe en `backend/.env`
2. Verifica que `BREVO_API_KEY` esté configurada
3. Reinicia el backend después de modificar `.env`

### Error: "Error 401: Unauthorized"

- La API key es incorrecta o ha expirado
- Verifica la API key en tu cuenta de Brevo
- Genera una nueva API key si es necesario

### Error: "Error 400: Bad Request"

- Verifica que `BREVO_FROM_EMAIL` esté verificado en Brevo
- Verifica el formato del email destinatario
- Revisa los logs del backend para más detalles

## 📚 Referencias

- [Brevo API Documentation](https://developers.brevo.com/reference/sendtransacemail)
- [Brevo API Keys](https://help.brevo.com/hc/en-us/articles/208467119)

## 🔒 Seguridad

- **NUNCA** comitas el archivo `.env` al repositorio
- La API key debe mantenerse secreta
- En producción, usa variables de entorno del servidor o un servicio de gestión de secretos

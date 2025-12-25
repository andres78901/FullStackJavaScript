# ⚠️ Nota Importante sobre Gmail

## 🔐 Contraseña de Aplicación

Si tu cuenta de Gmail tiene **verificación en dos pasos activada**, no podrás usar tu contraseña normal. Necesitarás generar una **"Contraseña de aplicación"** específica.

### Cómo generar una contraseña de aplicación:

1. **Ve a tu cuenta de Google**:
   - https://myaccount.google.com/

2. **Navega a Seguridad**:
   - En el menú lateral, haz clic en "Seguridad"

3. **Habilita la verificación en dos pasos** (si no está activada):
   - Busca "Verificación en dos pasos"
   - Sigue las instrucciones para activarla

4. **Genera una contraseña de aplicación**:
   - En la sección "Verificación en dos pasos", busca "Contraseñas de aplicaciones"
   - O visita directamente: https://myaccount.google.com/apppasswords
   - Selecciona "Correo" como aplicación
   - Selecciona "Otro (nombre personalizado)" como dispositivo
   - Escribe "Backend Email" como nombre
   - Haz clic en "Generar"

5. **Copia la contraseña generada**:
   - Aparecerá una contraseña de 16 caracteres (con espacios)
   - **Elimina los espacios** antes de usarla
   - Ejemplo: Si aparece "abcd efgh ijkl mnop", usa "abcdefghijklmnop"

6. **Actualiza el archivo .env**:
   ```env
   SMTP_PASSWORD=abcdefghijklmnop  # La contraseña de aplicación SIN espacios
   ```

### Si la contraseña normal no funciona:

Si intentas usar tu contraseña normal y recibes un error como:
- "Invalid login: 535-5.7.8 Username and Password not accepted"
- "Invalid credentials"

Esto significa que necesitas usar una contraseña de aplicación.

### Verificar que funciona:

Después de configurar la contraseña de aplicación, puedes probar el envío de emails desde la interfaz web en `/admin/email`.

## 📝 Configuración Actual

Tu configuración actual en `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=andres.lopez7890@gmail.com
SMTP_PASSWORD=Andr3sM4cB00kF3rn4nd0@1294
SMTP_FROM=andres.lopez7890@gmail.com
```

**Nota**: Si tienes verificación en dos pasos, reemplaza `SMTP_PASSWORD` con la contraseña de aplicación generada.

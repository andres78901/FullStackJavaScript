# 🔧 Solución: Error "Missing credentials for PLAIN"

## 🔴 Error

```
{
    "data": null,
    "message": "Error al enviar el email: Missing credentials for \"PLAIN\"",
    "code": 400
}
```

## 🔍 Causa

Este error ocurre cuando las variables de entorno SMTP no se están cargando correctamente. Las credenciales llegan vacías al servicio de email.

## ✅ Solución

### Opción 1: Instalar @nestjs/config (Recomendado)

1. **Instala el paquete**:
   ```bash
   cd backend
   npm install @nestjs/config --save
   ```

2. **Reinicia el servidor**:
   ```bash
   # Detén el servidor (Ctrl+C)
   # Luego reinícialo
   npm run start:dev
   ```

### Opción 2: Verificar el archivo .env

Asegúrate de que el archivo `.env` esté en la raíz de la carpeta `backend/` y tenga este formato:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=andres.lopez7890@gmail.com
SMTP_PASSWORD=Andr3sM4cB00kF3rn4nd0@1294
SMTP_FROM=andres.lopez7890@gmail.com
```

**Importante**: 
- No debe haber espacios alrededor del signo `=`
- No deben haber comillas alrededor de los valores (a menos que sea parte del valor)
- Cada variable debe estar en una línea separada

### Opción 3: Cargar dotenv manualmente (Temporal)

Si por alguna razón no puedes instalar `@nestjs/config`, puedes cargar dotenv manualmente en `main.ts`:

```typescript
import * as dotenv from 'dotenv';
import { join } from 'path';

// Cargar variables de entorno antes de iniciar la app
dotenv.config({ path: join(__dirname, '../.env') });
```

## 🔐 Importante: Contraseña de Aplicación de Gmail

Si tu cuenta de Gmail tiene **verificación en dos pasos activada**, necesitas usar una **contraseña de aplicación** en lugar de tu contraseña normal.

### Generar contraseña de aplicación:

1. Ve a: https://myaccount.google.com/apppasswords
2. Selecciona "Correo" y "Otro (nombre personalizado)"
3. Escribe "Backend Email"
4. Copia la contraseña generada (16 caracteres, sin espacios)
5. Actualiza `SMTP_PASSWORD` en el archivo `.env`

## ✅ Verificación

Después de aplicar la solución:

1. **Reinicia el servidor backend**:
   ```bash
   npm run start:dev
   ```

2. **Verifica los logs al iniciar**:
   - No debe aparecer ningún error sobre variables de entorno
   - El servidor debe iniciar correctamente

3. **Prueba enviar un email**:
   - Ve a `/admin/email`
   - Completa el formulario
   - Haz clic en "Enviar Email"
   - Debería enviarse correctamente

## 🐛 Si el problema persiste

1. **Verifica que el archivo .env existe**:
   ```bash
   ls -la backend/.env
   ```

2. **Verifica el contenido del archivo .env**:
   ```bash
   cat backend/.env | grep SMTP
   ```

3. **Verifica que el servidor esté leyendo las variables**:
   - Agrega un console.log temporal en `email.service.ts` para ver los valores
   - O verifica en los logs del servidor

4. **Asegúrate de reiniciar el servidor** después de cambiar el archivo .env

## 📝 Notas

- El archivo `.env` debe estar en `backend/.env` (no en la raíz del proyecto)
- Las variables de entorno solo se cargan cuando el servidor inicia
- Cualquier cambio en `.env` requiere reiniciar el servidor
- El archivo `.env` está en `.gitignore` y no debe subirse al repositorio

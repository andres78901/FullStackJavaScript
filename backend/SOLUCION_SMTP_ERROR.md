# 🔧 Solución: Error de Credenciales SMTP al Iniciar

## 🔴 Problema

El backend no puede iniciar porque el `EmailService` valida las credenciales SMTP en el constructor antes de que las variables de entorno se carguen, causando este error:

```
Error: Las credenciales SMTP no están configuradas. Por favor, configura SMTP_USER y SMTP_PASSWORD en el archivo .env
```

## ✅ Solución Aplicada

Se ha modificado el `EmailService` para usar **inicialización lazy** del transporter. Esto significa que:

1. El servicio se puede instanciar sin validar las credenciales inmediatamente
2. Las credenciales se validan solo cuando realmente se necesita enviar un email
3. Esto permite que el backend inicie correctamente incluso si las variables de entorno no están cargadas en el momento de la instanciación

## 📝 Pasos para Resolver

### 1. Instalar dotenv

Ejecuta en la terminal:

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm install
```

Esto instalará `dotenv` que se agregó a las dependencias.

### 2. Verificar que el archivo .env existe

El archivo `.env` debe estar en `backend/.env` con las siguientes variables:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=andres.lopez7890@gmail.com
SMTP_PASSWORD=tu-contraseña-app
SMTP_FROM=andres.lopez7890@gmail.com
```

### 3. Reiniciar el backend

Después de instalar las dependencias, reinicia el backend:

```bash
# Si estás usando npm run dev desde la raíz:
cd /Users/andreslopez/Desktop/DevBackend
npm run dev

# O si inicias el backend por separado:
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run start:dev
```

## 🔍 Cómo Funciona Ahora

1. **Al iniciar el backend**: `main.ts` carga las variables de entorno con `dotenv.config()`
2. **Al instanciar EmailService**: El servicio se crea sin validar credenciales (constructor vacío)
3. **Al enviar un email**: Se llama a `getTransporter()` que:
   - Valida que existan `SMTP_USER` y `SMTP_PASSWORD`
   - Crea el transporter de Nodemailer
   - Lo almacena en caché para uso futuro

## ⚠️ Si el Error Persiste

Si aún ves el error después de instalar dotenv:

1. **Verifica que el .env esté en la ubicación correcta**:
   ```bash
   ls -la backend/.env
   ```

2. **Verifica que las variables estén configuradas**:
   ```bash
   cat backend/.env | grep SMTP
   ```

3. **Verifica que dotenv se haya instalado**:
   ```bash
   cd backend
   npm list dotenv
   ```

4. **Revisa los logs del backend** para ver si dotenv se está cargando:
   ```
   [Nest] INFO [NestFactory] Starting Nest application...
   ```
   
   Si ves el mensaje "dotenv no disponible", significa que dotenv no se instaló correctamente.

## 📚 Referencias

- [Nodemailer Documentation](https://nodemailer.com/about/)
- [dotenv Documentation](https://github.com/motdotla/dotenv)

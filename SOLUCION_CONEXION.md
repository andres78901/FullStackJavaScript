# 🔧 Solución: ERR_CONNECTION_REFUSED y Problemas de Conexión

## 🔴 Problema

El frontend no puede conectarse al backend, mostrando errores:
- `ERR_CONNECTION_REFUSED`
- `concurrently: command not found`

## ✅ Soluciones

### 1. Instalar Dependencias en la Raíz del Proyecto

El error `concurrently: command not found` indica que falta instalar las dependencias en la raíz:

```bash
cd /Users/andreslopez/Desktop/DevBackend
npm install
```

Esto instalará `concurrently` que es necesario para ejecutar backend y frontend simultáneamente.

### 2. Iniciar el Backend

**Opción A: Iniciar todo junto (recomendado)**

```bash
cd /Users/andreslopez/Desktop/DevBackend
npm run dev
```

Esto iniciará tanto el backend como el frontend simultáneamente.

**Opción B: Iniciar por separado**

Terminal 1 - Backend:
```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run start:dev
```

Terminal 2 - Frontend:
```bash
cd /Users/andreslopez/Desktop/DevBackend/frontend
npm run dev
```

### 3. Verificar que el Backend Esté Corriendo

El backend debe estar corriendo en `http://localhost:3000`

Para verificar:
```bash
curl http://localhost:3000
```

O abre en el navegador: `http://localhost:3000/api` (debería mostrar Swagger)

### 4. Verificar la Configuración de la URL del API

El frontend está configurado para conectarse a:
- URL por defecto: `http://localhost:3000`
- Se puede configurar con la variable de entorno: `VITE_API_URL`

Para cambiar la URL del API, crea un archivo `.env` en la carpeta `frontend/`:

```env
VITE_API_URL=http://localhost:3000
```

### 5. Verificar que MongoDB Esté Corriendo

El backend necesita MongoDB. Si no está corriendo, verás errores de conexión:

```bash
# Verificar si MongoDB está corriendo (macOS con Homebrew)
brew services list | grep mongodb

# Iniciar MongoDB (macOS)
brew services start mongodb-community

# O usando Docker
docker start mongodb
```

### 6. Verificar Variables de Entorno del Backend

Asegúrate de que el archivo `.env` exista en `backend/` con:

```env
MONGODB_URI=mongodb://localhost:27017/pruebasnestjs
PORT=3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=andres.lopez7890@gmail.com
SMTP_PASSWORD=tu-contraseña
SMTP_FROM=andres.lopez7890@gmail.com
```

## 🔍 Verificación Paso a Paso

1. **Verifica que las dependencias estén instaladas**:
   ```bash
   # En la raíz
   ls node_modules/concurrently
   
   # En backend
   ls backend/node_modules/@nestjs/core
   
   # En frontend
   ls frontend/node_modules/react
   ```

2. **Inicia MongoDB**:
   ```bash
   brew services start mongodb-community
   # O
   docker start mongodb
   ```

3. **Inicia el backend**:
   ```bash
   cd backend
   npm run start:dev
   ```
   
   Deberías ver:
   ```
   [Nest] INFO  [NestFactory] Starting Nest application...
   [Nest] INFO  [InstanceLoader] AppModule dependencies initialized
   [Nest] INFO  [NestApplication] Nest application successfully started
   ```

4. **Inicia el frontend** (en otra terminal):
   ```bash
   cd frontend
   npm run dev
   ```
   
   Deberías ver:
   ```
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:5173/
   ```

5. **Prueba la conexión**:
   - Abre `http://localhost:5173` en el navegador
   - Intenta hacer login
   - Debería funcionar correctamente

## 🐛 Troubleshooting

### Error: "Cannot find module"

Si ves errores de módulos no encontrados:

```bash
# Reinstalar todas las dependencias
cd /Users/andreslopez/Desktop/DevBackend
npm run install:all
```

### Error: "Port 3000 already in use"

Si el puerto 3000 está ocupado:

1. **Cambiar el puerto del backend**:
   ```env
   # En backend/.env
   PORT=3001
   ```

2. **Actualizar la URL del frontend**:
   ```env
   # En frontend/.env
   VITE_API_URL=http://localhost:3001
   ```

### Error: "ECONNREFUSED 127.0.0.1:27017"

MongoDB no está corriendo. Inícialo:

```bash
brew services start mongodb-community
```

### El backend inicia pero el frontend no se conecta

1. Verifica que el backend esté escuchando en el puerto correcto
2. Verifica la URL en `frontend/src/config/axios.ts`
3. Verifica que no haya errores de CORS (debería estar configurado en `backend/src/main.ts`)

## 📝 Orden Recomendado de Inicio

1. **MongoDB** → Primero
2. **Backend** → Segundo (puerto 3000)
3. **Frontend** → Tercero (puerto 5173)

O simplemente ejecuta desde la raíz:
```bash
npm run dev
```

Esto iniciará todo automáticamente si `concurrently` está instalado.

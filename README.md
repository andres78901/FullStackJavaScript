# 🚀 DevBackend - Proyecto Full Stack

Proyecto full stack con Backend en NestJS y Frontend en React.

## 📁 Estructura del Proyecto

```
DevBackend/
├── backend/          # API REST con NestJS
│   ├── src/
│   └── package.json
├── frontend/         # Frontend con React + Vite
│   ├── src/
│   └── package.json
└── package.json      # Scripts para ejecutar ambos proyectos
```

## 🛠️ Tecnologías

### Backend
- **NestJS** - Framework Node.js
- **MongoDB** - Base de datos
- **Mongoose** - ODM para MongoDB
- **Swagger** - Documentación de API

### Frontend
- **React** - Biblioteca de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool
- **Axios** - Cliente HTTP

## 🚀 Instalación

### 1. Instalar todas las dependencias

```bash
npm run install:all
```

O manualmente:

```bash
# Instalar dependencias del proyecto raíz
npm install

# Instalar dependencias del backend
cd backend
npm install

# Instalar dependencias del frontend
cd ../frontend
npm install
```

### 2. Configurar MongoDB

Asegúrate de que MongoDB esté corriendo:

```bash
# macOS
brew services start mongodb-community

# Verificar que está corriendo
mongosh mongodb://localhost:27017/pruebasnestjs
```

## 🎯 Ejecutar el Proyecto

### Ejecutar Backend y Frontend simultáneamente

```bash
npm run dev
```

Esto iniciará:
- **Backend** en `http://localhost:3000`
- **Frontend** en `http://localhost:5173`

### Ejecutar por separado

#### Solo Backend
```bash
npm run dev:backend
# o
cd backend && npm run start:dev
```

#### Solo Frontend
```bash
npm run dev:frontend
# o
cd frontend && npm run dev
```

## 📦 Scripts Disponibles

### Desde la raíz del proyecto:

- `npm run dev` - Ejecuta backend y frontend simultáneamente
- `npm run dev:backend` - Solo backend
- `npm run dev:frontend` - Solo frontend
- `npm run build` - Compila ambos proyectos
- `npm run install:all` - Instala todas las dependencias

### Backend (desde `backend/`):

- `npm run start:dev` - Modo desarrollo con hot-reload
- `npm run build` - Compilar
- `npm run test` - Ejecutar tests

### Frontend (desde `frontend/`):

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Compilar para producción
- `npm run preview` - Preview de la build

## 🌐 URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api

## 📝 Endpoints del Backend

- `GET /` - Obtener todos los recursos con conteo
- `POST /` - Crear nuevo recurso
- `PUT /:id` - Actualizar recurso completo
- `PATCH /:id` - Actualizar recurso parcial
- `DELETE /:id` - Eliminar recurso

## 🔧 Configuración

### Backend
- Puerto: `3000` (configurable con variable de entorno `PORT`)
- Base de datos: `pruebasnestjs`
- MongoDB URI: `mongodb://localhost:27017/pruebasnestjs`

### Frontend
- Puerto: `5173` (configurable en `vite.config.ts`)
- Proxy configurado para `/api` → `http://localhost:3000`

## 📚 Documentación

- Ver documentación de MongoDB: `backend/MONGODB.md`
- Ver estructura del proyecto: `backend/src/ESTRUCTURA.md`

## 🐛 Solución de Problemas

### MongoDB no conecta
Ver `backend/SOLUCION_MONGODB.md` para instrucciones detalladas.

### Puerto ya en uso
```bash
# Ver qué proceso usa el puerto
lsof -ti:3000  # Backend
lsof -ti:5173  # Frontend

# Matar el proceso
kill -9 <PID>
```

### Errores de CORS
El backend ya tiene CORS habilitado para `http://localhost:5173`. Si cambias el puerto del frontend, actualiza `backend/src/main.ts`.

## 📄 Licencia

ISC


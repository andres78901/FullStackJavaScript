# 🍃 Configuración de MongoDB

Este proyecto utiliza MongoDB como base de datos con Mongoose como ODM (Object Document Mapper).

## 📋 Requisitos Previos

1. **MongoDB instalado localmente** o
2. **Cuenta en MongoDB Atlas** (nube)

### Opción 1: MongoDB Local

#### Instalación en macOS
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Instalación en Linux
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# O usando Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

#### Instalación en Windows
Descargar desde: https://www.mongodb.com/try/download/community

### Opción 2: MongoDB Atlas (Nube)

1. Crear cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crear un cluster gratuito
3. Obtener la cadena de conexión

## ⚙️ Configuración

### Variables de Entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
# MongoDB Connection String
# Para MongoDB local:
MONGODB_URI=mongodb://localhost:27017/backend

# Para MongoDB Atlas (nube):
# MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/backend?retryWrites=true&w=majority

# Puerto del servidor (opcional, por defecto 3000)
PORT=3000
```

### Instalar dotenv (Opcional)

Si quieres usar archivos `.env`, instala:

```bash
npm install --save @nestjs/config
```

Luego actualiza `app.module.ts`:

```typescript
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/backend'),
    // ...
  ],
})
```

## 🚀 Uso

### Iniciar MongoDB Local

```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongodb

# Docker
docker start mongodb
```

### Verificar Conexión

El servidor se conectará automáticamente a MongoDB al iniciar. Si hay errores de conexión, verifica:

1. Que MongoDB esté corriendo
2. Que la URI de conexión sea correcta
3. Que el puerto 27017 esté disponible

## 📊 Estructura de Datos

### Schema de Ejemplo

El proyecto incluye un schema de ejemplo (`Example`) con los siguientes campos:

- `name` (String, requerido): Nombre del ejemplo
- `description` (String, opcional): Descripción del ejemplo
- `active` (Boolean, opcional, default: true): Estado activo
- `createdAt` (Date, automático): Fecha de creación
- `updatedAt` (Date, automático): Fecha de actualización

## 🔍 Operaciones CRUD

### GET - Obtener todos los recursos
```bash
curl http://localhost:3000
```

### POST - Crear recurso
```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{"name":"Ejemplo 1","description":"Descripción del ejemplo","active":true}'
```

### PUT - Actualizar recurso completo
```bash
curl -X PUT http://localhost:3000/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"Ejemplo Actualizado","description":"Nueva descripción","active":false}'
```

### PATCH - Actualizar recurso parcial
```bash
curl -X PATCH http://localhost:3000/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"Solo actualizar nombre"}'
```

### DELETE - Eliminar recurso
```bash
curl -X DELETE http://localhost:3000/{id}
```

## 🛠️ Herramientas Útiles

### MongoDB Compass (GUI)
Descargar desde: https://www.mongodb.com/products/compass

### MongoDB Shell (mongosh)
```bash
# Conectar a MongoDB local
mongosh

# Conectar a base de datos específica
mongosh mongodb://localhost:27017/backend

# Listar bases de datos
show dbs

# Usar base de datos
use backend

# Listar colecciones
show collections

# Consultar documentos
db.examples.find()
```

## 📝 Notas

- La base de datos se crea automáticamente al insertar el primer documento
- Los timestamps (`createdAt`, `updatedAt`) se manejan automáticamente
- Los IDs son ObjectId de MongoDB generados automáticamente


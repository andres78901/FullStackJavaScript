# 🔧 Solución al Error de Conexión MongoDB

## Error: `ECONNREFUSED 127.0.0.1:27017`

Este error indica que MongoDB no está corriendo o no está instalado.

## 🚀 Soluciones Rápidas

### Opción 1: Instalar MongoDB con Homebrew (Recomendado para macOS)

```bash
# 1. Agregar el tap de MongoDB
brew tap mongodb/brew

# 2. Instalar MongoDB
brew install mongodb-community

# 3. Iniciar MongoDB
brew services start mongodb-community

# 4. Verificar que está corriendo
brew services list | grep mongodb
```

### Opción 2: Usar Docker (Si tienes Docker instalado)

```bash
# 1. Iniciar Docker Desktop (si no está corriendo)

# 2. Ejecutar MongoDB en un contenedor
docker run -d --name mongodb -p 27017:27017 -e MONGO_INITDB_DATABASE=backend mongo:latest

# 3. Verificar que está corriendo
docker ps | grep mongodb
```

### Opción 3: MongoDB Atlas (Nube - Gratis)

1. Crear cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Crear un cluster gratuito
3. Obtener la cadena de conexión
4. Actualizar `MONGODB_URI` en el código o `.env`

## ⚙️ Verificar Instalación

### Verificar que MongoDB está corriendo:

```bash
# Verificar proceso
ps aux | grep mongod

# Verificar puerto
lsof -ti:27017

# Probar conexión
mongosh mongodb://localhost:27017
```

### Comandos útiles de MongoDB:

```bash
# Iniciar MongoDB
brew services start mongodb-community

# Detener MongoDB
brew services stop mongodb-community

# Reiniciar MongoDB
brew services restart mongodb-community

# Ver estado
brew services list
```

## 🔍 Solución Temporal: Hacer el Servidor más Resiliente

Si quieres que el servidor no falle al iniciar si MongoDB no está disponible, puedes modificar la conexión para que sea opcional o manejar el error:

### Opción A: Conexión con manejo de errores

Actualizar `app.module.ts`:

```typescript
MongooseModule.forRootAsync({
  useFactory: () => ({
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/backend',
    retryWrites: true,
    w: 'majority',
  }),
}),
```

### Opción B: Validar conexión antes de iniciar

Agregar validación en `main.ts`:

```typescript
import { connect } from 'mongoose';

async function bootstrap() {
  try {
    await connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/backend');
    console.log('✅ MongoDB conectado exitosamente');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    console.log('💡 Asegúrate de que MongoDB esté corriendo');
    process.exit(1);
  }
  
  // ... resto del código
}
```

## 📝 Pasos Inmediatos

1. **Instalar MongoDB** (elige una opción):
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   brew services start mongodb-community
   ```

2. **Verificar instalación**:
   ```bash
   mongosh --version
   ```

3. **Reiniciar el servidor NestJS**:
   ```bash
   npm run start:dev
   ```

4. **Probar conexión**:
   ```bash
   curl http://localhost:3000
   ```

## 🆘 Si el problema persiste

- Verifica que el puerto 27017 no esté bloqueado por firewall
- Verifica los logs de MongoDB: `tail -f /usr/local/var/log/mongodb/mongo.log`
- Intenta conectar manualmente: `mongosh mongodb://localhost:27017/backend`


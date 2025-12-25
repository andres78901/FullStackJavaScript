# 🔐 Variables de Entorno - Autenticación JWT

Este documento describe todas las variables de entorno necesarias para el funcionamiento del módulo de autenticación.

## 📋 Variables Requeridas

### Variables de Autenticación JWT

#### `JWT_SECRET`
- **Descripción**: Secreto utilizado para firmar y verificar los access tokens JWT
- **Tipo**: String
- **Requerido**: Sí (pero tiene un valor por defecto para desarrollo)
- **Valor por defecto**: `'default-secret-key-change-in-production'`
- **Ejemplo**: `JWT_SECRET=tu-secreto-super-seguro-aqui`
- **Recomendación**: 
  - En producción, usar un secreto fuerte de al menos 32 caracteres
  - Generar usando: `openssl rand -base64 32`
  - **NUNCA** commitear el secreto real en el repositorio

#### `JWT_REFRESH_SECRET`
- **Descripción**: Secreto utilizado para firmar y verificar los refresh tokens JWT
- **Tipo**: String
- **Requerido**: Sí (pero tiene un valor por defecto para desarrollo)
- **Valor por defecto**: `'default-refresh-secret-key-change-in-production'`
- **Ejemplo**: `JWT_REFRESH_SECRET=tu-refresh-secreto-super-seguro-aqui`
- **Recomendación**: 
  - Debe ser diferente al `JWT_SECRET`
  - En producción, usar un secreto fuerte de al menos 32 caracteres
  - Generar usando: `openssl rand -base64 32`

#### `JWT_EXPIRES_IN`
- **Descripción**: Tiempo de expiración del access token
- **Tipo**: String (formato de tiempo de `jsonwebtoken`)
- **Requerido**: No
- **Valor por defecto**: `'15m'` (15 minutos)
- **Ejemplos válidos**: 
  - `'15m'` - 15 minutos
  - `'1h'` - 1 hora
  - `'2d'` - 2 días
  - `'90d'` - 90 días
- **Recomendación**: 
  - Para access tokens: `15m` a `1h` (tokens de corta duración)
  - Los access tokens deben expirar rápidamente por seguridad

#### `JWT_REFRESH_EXPIRES_IN`
- **Descripción**: Tiempo de expiración del refresh token
- **Tipo**: String (formato de tiempo de `jsonwebtoken`)
- **Requerido**: No
- **Valor por defecto**: `'7d'` (7 días)
- **Ejemplos válidos**: 
  - `'7d'` - 7 días
  - `'30d'` - 30 días
  - `'90d'` - 90 días
- **Recomendación**: 
  - Para refresh tokens: `7d` a `30d` (tokens de larga duración)
  - Los refresh tokens pueden durar más porque se usan para renovar access tokens

### Variables de Base de Datos

#### `MONGODB_URI`
- **Descripción**: URI de conexión a MongoDB
- **Tipo**: String
- **Requerido**: No (tiene valor por defecto)
- **Valor por defecto**: `'mongodb://localhost:27017/pruebasnestjs'`
- **Ejemplo local**: `MONGODB_URI=mongodb://localhost:27017/backend`
- **Ejemplo Atlas**: `MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/backend?retryWrites=true&w=majority`

### Variables del Servidor

#### `PORT`
- **Descripción**: Puerto en el que se ejecutará el servidor
- **Tipo**: Number
- **Requerido**: No
- **Valor por defecto**: `3000`
- **Ejemplo**: `PORT=3000`

## 📝 Archivo `.env` de Ejemplo

Crea un archivo `.env` en la raíz del proyecto `backend/` con el siguiente contenido:

```env
# Base de datos
MONGODB_URI=mongodb://localhost:27017/backend

# Servidor
PORT=3000

# JWT - Access Tokens
JWT_SECRET=tu-secreto-super-seguro-para-access-tokens-cambiar-en-produccion
JWT_EXPIRES_IN=15m

# JWT - Refresh Tokens
JWT_REFRESH_SECRET=tu-secreto-super-seguro-para-refresh-tokens-cambiar-en-produccion
JWT_REFRESH_EXPIRES_IN=7d
```

## 🔒 Seguridad en Producción

### ⚠️ Importante

1. **NUNCA** commitear el archivo `.env` con valores reales al repositorio
2. **SIEMPRE** usar valores diferentes para `JWT_SECRET` y `JWT_REFRESH_SECRET`
3. **SIEMPRE** generar secretos fuertes usando herramientas criptográficas
4. **SIEMPRE** rotar los secretos periódicamente en producción
5. **SIEMPRE** usar variables de entorno del sistema o servicios de gestión de secretos (AWS Secrets Manager, Azure Key Vault, etc.)

### Generar Secretos Seguros

```bash
# Generar secreto para JWT_SECRET
openssl rand -base64 32

# Generar secreto para JWT_REFRESH_SECRET (diferente)
openssl rand -base64 32
```

### Configuración en Producción

En producción, configura las variables de entorno directamente en el servidor o usando servicios de gestión de secretos:

```bash
# Ejemplo con variables de entorno del sistema
export JWT_SECRET=$(openssl rand -base64 32)
export JWT_REFRESH_SECRET=$(openssl rand -base64 32)
export JWT_EXPIRES_IN=15m
export JWT_REFRESH_EXPIRES_IN=7d
```

## 🧪 Configuración para Tests

Para los tests, las variables de entorno se configuran automáticamente en los archivos de test. No es necesario configurarlas manualmente.

## 📚 Referencias

- [NestJS JWT Module Documentation](https://docs.nestjs.com/security/authentication)
- [jsonwebtoken Library](https://github.com/auth0/node-jsonwebtoken)
- [OWASP JWT Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)


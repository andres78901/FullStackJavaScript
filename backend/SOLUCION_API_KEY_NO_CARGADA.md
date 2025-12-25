# 🔧 Solución: API Key de Brevo no se carga

## 🔴 Problema

El error indica:
```
La API key de Brevo no está configurada. Por favor, configura BREVO_API_KEY en el archivo .env
```

Pero el archivo `.env` SÍ tiene la API key configurada.

## 🔍 Causas Posibles

### 1. Backend no se reinició después de modificar .env

**Solución**: Reinicia el backend completamente:

```bash
# Detén el backend (Ctrl+C en la terminal donde está corriendo)
# Luego reinicia:
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run start:dev
```

### 2. dotenv no está cargando el archivo .env

**Verificación**: Busca en los logs del backend al iniciar. Deberías ver:

```
📧 Variables Brevo API cargadas: { apiKey: '✓', fromEmail: '✓', fromName: '✓' }
```

Si ves `apiKey: '✗'`, significa que dotenv no está cargando el archivo.

**Solución**: 
- Verifica que el archivo `.env` esté en `backend/.env` (no en la raíz del proyecto)
- Verifica que no haya espacios extraños o caracteres especiales en el archivo

### 3. El path del archivo .env es incorrecto

**Verificación**: El código carga el archivo desde `../.env` relativo a `dist/src/main.js`.

**Solución**: Si el problema persiste, usa una ruta absoluta o verifica la estructura de carpetas.

## ✅ Pasos de Solución

### Paso 1: Verificar el archivo .env

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
cat .env | grep BREVO_API_KEY
```

Deberías ver:
```
BREVO_API_KEY=your-brevo-api-key-here
```

### Paso 2: Verificar que dotenv esté instalado

```bash
npm list dotenv
```

Deberías ver dotenv listado.

### Paso 3: Reiniciar el backend

**MUY IMPORTANTE**: Después de modificar `.env`, SIEMPRE debes reiniciar el backend.

```bash
# Detén el proceso actual (Ctrl+C)
# Reinicia:
npm run start:dev
```

### Paso 4: Verificar los logs

Al iniciar, deberías ver:

```
📧 Variables Brevo API cargadas: { apiKey: '✓', fromEmail: '✓', fromName: '✓' }
🔧 EmailService - Configuración Brevo: { apiKeyExists: true, apiKeyLength: 64, apiKeyPreview: 'xkeysib-...' }
```

Si ves `apiKeyExists: false`, el problema está en la carga de variables de entorno.

## 🐛 Debug Adicional

Si el problema persiste, agrega este código temporal en `main.ts` para ver qué está pasando:

```typescript
console.log('🔍 Debug - Variables de entorno:');
console.log('BREVO_API_KEY:', process.env.BREVO_API_KEY ? 'EXISTE' : 'NO EXISTE');
console.log('Path del .env:', envPath);
console.log('Archivo existe:', require('fs').existsSync(envPath));
```

## 📝 Notas Importantes

1. **NUNCA** comitas el archivo `.env` al repositorio
2. El archivo `.env` debe estar en `backend/.env` (no en la raíz)
3. El backend DEBE reiniciarse después de modificar `.env`
4. Verifica que no haya espacios antes o después del `=` en el `.env`

## ✅ Verificación Final

Después de seguir todos los pasos:

1. El backend inicia sin errores
2. Los logs muestran `apiKey: '✓'`
3. Puedes enviar emails sin el error de "API key no configurada"

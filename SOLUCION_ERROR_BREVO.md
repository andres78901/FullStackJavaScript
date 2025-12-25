# 🔧 Solución de Errores Comunes con Brevo API

## 🔴 Error: "Cannot find module 'axios'"

### Síntoma:
```
Error: Cannot find module 'axios'
```

### Solución:
Instala axios ejecutando:
```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm install
```

O específicamente:
```bash
npm install axios
```

---

## 🔴 Error: "BREVO_API_KEY no está configurada"

### Síntoma:
```
La API key de Brevo no está configurada. Por favor, configura BREVO_API_KEY en el archivo .env
```

### Solución:
1. Verifica que el archivo `.env` existe en `backend/.env`
2. Verifica que contiene:
   ```env
   BREVO_API_KEY=tu-api-key-aqui
   BREVO_FROM_EMAIL=tu-email@ejemplo.com
   BREVO_FROM_NAME=Nombre del Remitente
   ```
3. Reinicia el backend después de modificar `.env`

---

## 🔴 Error: "Error 401: Unauthorized" o "Invalid API key"

### Síntoma:
```
Error al enviar el email mediante Brevo: Error 401: Unauthorized
```

### Solución:
- La API key es incorrecta o ha expirado
- Verifica la API key en tu cuenta de Brevo: https://app.brevo.com/settings/keys/api
- Genera una nueva API key si es necesario
- Asegúrate de copiar la API key completa sin espacios

---

## 🔴 Error: "Error 400: Bad Request"

### Síntoma:
```
Error al enviar el email mediante Brevo: Error 400: Bad Request
```

### Posibles causas y soluciones:

1. **Email remitente no verificado**:
   - El email en `BREVO_FROM_EMAIL` debe estar verificado en Brevo
   - Ve a: https://app.brevo.com/settings/senders
   - Verifica tu email remitente

2. **Formato de email inválido**:
   - Verifica que el email destinatario tenga un formato válido
   - Verifica que el email remitente tenga un formato válido

3. **API key no tiene permisos**:
   - Verifica que la API key tenga permisos para enviar emails transaccionales
   - Revisa los permisos en: https://app.brevo.com/settings/keys/api

---

## 🔴 Error: "Error de conexión" o Timeout

### Síntoma:
```
Error de conexión al intentar enviar el email. Por favor, verifica tu conexión a internet.
```

### Solución:
1. Verifica tu conexión a internet
2. Verifica que puedas acceder a `https://api.brevo.com`
3. Si estás detrás de un proxy/firewall, configura axios para usarlo
4. Verifica que no haya bloqueos de firewall corporativo

---

## 🔴 Error: "Cannot read property 'data' of undefined"

### Síntoma:
```
TypeError: Cannot read property 'data' of undefined
```

### Solución:
- Este error puede ocurrir si la respuesta de Brevo no tiene el formato esperado
- Verifica los logs del backend para ver la respuesta completa
- Puede ser un problema temporal de Brevo, intenta de nuevo

---

## 📋 Checklist de Verificación

Antes de reportar un error, verifica:

- [ ] `axios` está instalado (`npm list axios`)
- [ ] El archivo `.env` existe en `backend/.env`
- [ ] `BREVO_API_KEY` está configurada en `.env`
- [ ] `BREVO_FROM_EMAIL` está configurada en `.env`
- [ ] El backend se reinició después de modificar `.env`
- [ ] El email remitente está verificado en Brevo
- [ ] La API key tiene permisos para enviar emails
- [ ] Tienes conexión a internet
- [ ] Puedes acceder a `https://api.brevo.com`

---

## 🔍 Cómo Ver los Logs del Error

1. Revisa la consola del backend donde está corriendo
2. Busca mensajes que empiecen con "Error al enviar el email"
3. Revisa los logs completos del servidor

---

## 📞 Si el Problema Persiste

Si después de verificar todo lo anterior el problema persiste:

1. Copia el **mensaje de error completo** de la consola del backend
2. Verifica el archivo `.env` (sin mostrar la API key completa por seguridad)
3. Indica qué comando ejecutaste y qué respuesta recibiste

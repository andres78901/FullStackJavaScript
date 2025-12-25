# ⚠️ Nota: Configuración de Sender en Brevo

## 🔴 Error Recibido

```
Your DMARC policy requires your domain to be authenticated before creating a sender with this domain. Authenticate domain and then create a sender.
```

## 📝 Explicación

Este error indica que:
1. El dominio (`example.com` en el ejemplo) requiere autenticación de dominio en Brevo
2. Debes autenticar el dominio primero antes de poder crear un sender con ese dominio

## ✅ Soluciones

### Opción 1: Usar un Email Verificado Existente

Verifica qué senders ya tienes configurados usando:

```bash
curl -X GET https://api.brevo.com/v3/senders \
     -H "api-key: YOUR_BREVO_API_KEY" \
     -H "Content-Type: application/json"
```

Usa uno de los emails que ya estén verificados y actualiza el `.env`:

```env
BREVO_FROM_EMAIL=email-verificado@tudominio.com
BREVO_FROM_NAME=Nombre del Remitente
```

### Opción 2: Autenticar el Dominio en Brevo

Si necesitas usar un dominio específico:

1. Ve a: https://app.brevo.com/settings/senders/domains
2. Haz clic en **Add a domain**
3. Ingresa tu dominio
4. Sigue las instrucciones para agregar los registros DNS requeridos
5. Una vez autenticado, podrás crear senders con ese dominio

### Opción 3: Usar un Email que No Requiera Dominio (Solo para Pruebas)

Para desarrollo/pruebas, puedes usar un email personal (como Gmail) que Brevo permita verificar más fácilmente.

## 🔧 Actualizar la Configuración

Una vez que tengas un sender verificado:

1. Actualiza `backend/.env`:
   ```env
   BREVO_FROM_EMAIL=tu-email-verificado@ejemplo.com
   BREVO_FROM_NAME=Nombre del Remitente
   ```

2. Reinicia el backend:
   ```bash
   npm run start:dev
   ```

## 📚 Referencias

- [Brevo Domain Authentication](https://help.brevo.com/hc/en-us/articles/209467485)
- [Brevo Senders Management](https://app.brevo.com/settings/senders)

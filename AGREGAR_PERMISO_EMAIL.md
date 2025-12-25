# 📧 Agregar Permiso email.send a los Roles

Este documento explica cómo agregar el permiso `email.send` a los roles del sistema para que los usuarios puedan acceder al módulo de envío de emails.

## 🎯 Opción 1: Desde la Interfaz Web (Recomendado)

1. **Inicia sesión** en la aplicación con un usuario que tenga permisos para gestionar roles

2. **Ve a Roles y Privilegios**:
   - Navega a `/admin/roles` en el navegador
   - O haz clic en "Roles y Privilegios" en el menú lateral

3. **Edita el rol** al que deseas agregar el permiso (por ejemplo, "admin" o "root"):
   - Haz clic en el icono de editar (lápiz) del rol
   - O haz clic en "Ver" y luego en "Editar"

4. **Agrega el permiso**:
   - En el campo de permisos, agrega `email.send`
   - Si ya hay permisos, puedes agregarlo al final separado por comas o en una nueva línea
   - Ejemplo de lista de permisos:
     ```
     users.read
     users.create
     users.update
     roles.read
     roles.create
     email.send  ← Agregar este permiso
     ```

5. **Guarda los cambios**:
   - Haz clic en "Actualizar" o "Guardar"
   - El permiso quedará agregado al rol

6. **Verifica que los usuarios tengan el rol asignado**:
   - Ve a `/admin/users`
   - Verifica que los usuarios que necesitan enviar emails tengan el rol con el permiso asignado

7. **Cierra sesión y vuelve a iniciar**:
   - Es importante cerrar sesión y volver a iniciar para que los permisos se refresquen en el token JWT

## 🔧 Opción 2: Usando Script de Node.js (Más rápido)

### Requisitos Previos

- Node.js instalado
- MongoDB accesible
- Variables de entorno configuradas (o editar el script con la URI de MongoDB)

### Pasos

1. **Navega a la carpeta del backend**:
   ```bash
   cd backend
   ```

2. **Ejecuta el script**:
   ```bash
   npm run add-email-permission
   ```

   O directamente con Node.js:
   ```bash
   node scripts/add-email-permission.js
   ```

3. **Verifica la salida**:
   El script mostrará qué roles fueron actualizados:
   ```
   🔌 Conectando a MongoDB...
   ✅ Conectado a MongoDB

   🔍 Buscando roles para agregar el permiso "email.send"...

   ✅ Permiso "email.send" agregado al rol "admin"
      Permisos actuales: users.read, roles.read, email.send

   ✅ Permiso "email.send" agregado al rol "root"
      Permisos actuales: users.read, roles.read, email.send

   ✨ Proceso completado exitosamente
   🔌 Conexión cerrada
   🎉 Script finalizado
   ```

## 🗄️ Opción 3: Directamente en MongoDB

Si tienes acceso directo a MongoDB, puedes ejecutar estos comandos:

### Usando MongoDB Shell (mongosh)

```javascript
// Conectar a la base de datos
use tu_base_de_datos

// Agregar permiso al rol "admin"
db.roles.updateOne(
  { name: "admin" },
  { $addToSet: { permissions: "email.send" } }
)

// Agregar permiso al rol "root"
db.roles.updateOne(
  { name: "root" },
  { $addToSet: { permissions: "email.send" } }
)

// Verificar que se agregó correctamente
db.roles.find({ name: { $in: ["admin", "root"] } }, { name: 1, permissions: 1 })
```

### Usando MongoDB Compass

1. Abre MongoDB Compass y conéctate a tu base de datos
2. Navega a la colección `roles`
3. Busca el rol que deseas actualizar (por ejemplo, "admin")
4. Haz clic en "Edit Document"
5. En el campo `permissions`, agrega `"email.send"` al array
6. Haz clic en "Update"

## ✅ Verificación

Después de agregar el permiso, verifica que todo funcione:

1. **Cierra sesión** y **vuelve a iniciar sesión** (importante para refrescar los permisos)

2. **Verifica que el menú aparezca**:
   - Deberías ver "Enviar Email" en el menú lateral

3. **Verifica que puedas acceder**:
   - Navega a `/admin/email`
   - Deberías poder ver el formulario de envío de emails

4. **Prueba enviar un email**:
   - Completa el formulario
   - Haz clic en "Enviar Email"
   - Deberías recibir una confirmación de éxito

## 🐛 Solución de Problemas

### El permiso se agregó pero el menú no aparece

**Causa**: Los permisos no se han refrescado en el token JWT

**Solución**:
1. Cierra sesión completamente
2. Vuelve a iniciar sesión
3. Los permisos se cargarán desde el perfil del usuario

### El script no encuentra los roles

**Causa**: Los nombres de los roles pueden ser diferentes o no existen

**Solución**:
1. Verifica los nombres exactos de los roles en la base de datos:
   ```javascript
   db.roles.find({}, { name: 1 })
   ```
2. Edita el script y actualiza el array `rolesToUpdate` con los nombres correctos

### Error de conexión a MongoDB

**Causa**: La URI de MongoDB no está configurada correctamente

**Solución**:
1. Verifica que el archivo `.env` tenga `MONGODB_URI` configurado
2. O edita el script y cambia la constante `MONGODB_URI` directamente

## 📝 Notas Importantes

- El permiso debe llamarse exactamente `email.send` (con punto)
- Los permisos son case-sensitive
- Si el permiso ya existe, el script no lo duplicará (usa `$addToSet` en MongoDB)
- Los usuarios deben cerrar sesión y volver a iniciar para ver los cambios en sus permisos

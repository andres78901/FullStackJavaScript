# 🔐 Configuración de Permisos para el Módulo de Email

## 📋 Permiso Requerido

El módulo de email utiliza el permiso **`email.send`** para controlar el acceso.

## ⚙️ Configuración

### 1. Crear el Permiso en un Rol

Para que un usuario pueda enviar emails, debes asignar el permiso `email.send` a su rol:

#### Opción A: Desde la Interfaz Web

1. Ve a **Roles y Privilegios** (`/admin/roles`)
2. Selecciona el rol al que deseas agregar el permiso (por ejemplo, "admin" o "root")
3. Edita el rol y agrega el permiso `email.send` a la lista de permisos
4. Guarda los cambios

#### Opción B: Desde la Base de Datos

Puedes agregar el permiso directamente en MongoDB:

```javascript
// Conectar a MongoDB
use tu_base_de_datos

// Encontrar el rol (ej: admin)
db.roles.findOne({ name: "admin" })

// Agregar el permiso email.send
db.roles.updateOne(
  { name: "admin" },
  { $addToSet: { permissions: "email.send" } }
)
```

#### Opción C: Desde la API

```bash
# Obtener el rol actual
curl -X GET http://localhost:3000/roles/{roleId} \
  -H "Authorization: Bearer TU_TOKEN"

# Actualizar el rol agregando el permiso
curl -X PUT http://localhost:3000/roles/{roleId} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN" \
  -d '{
    "permissions": ["users.read", "roles.read", "email.send"]
  }'
```

### 2. Asignar el Rol al Usuario

Asegúrate de que el usuario tenga asignado el rol que contiene el permiso `email.send`:

1. Ve a **Administración de Usuarios** (`/admin/users`)
2. Selecciona el usuario
3. Edita el usuario y asigna el rol correspondiente
4. Guarda los cambios

## ✅ Verificación

Una vez configurado el permiso:

1. **El usuario debe tener el permiso `email.send`** en su rol
2. **El usuario debe tener asignado ese rol**
3. **El menú "Enviar Email" aparecerá** en el menú lateral
4. **La ruta `/admin/email` será accesible** para ese usuario

## 🔍 Troubleshooting

### El menú "Enviar Email" no aparece

**Causa**: El usuario no tiene el permiso `email.send`

**Solución**:
1. Verifica que el rol del usuario contenga el permiso `email.send`
2. Verifica que el usuario tenga asignado ese rol
3. Cierra sesión y vuelve a iniciar sesión para refrescar los permisos

### Error 403 al intentar enviar email

**Causa**: El token JWT no incluye el permiso `email.send`

**Solución**:
1. Asegúrate de que el rol tenga el permiso `email.send`
2. Cierra sesión y vuelve a iniciar sesión para obtener un nuevo token con los permisos actualizados

### El endpoint funciona pero el menú no aparece

**Causa**: Los permisos no se han refrescado en el frontend

**Solución**:
1. Cierra sesión completamente
2. Inicia sesión nuevamente
3. El `AuthContext` cargará los permisos actualizados del perfil del usuario

## 📝 Notas Importantes

- El permiso debe llamarse exactamente `email.send` (con punto)
- Los permisos son case-sensitive
- Los permisos se cargan desde el rol del usuario al iniciar sesión
- Si cambias los permisos de un rol, los usuarios deben cerrar sesión y volver a iniciar para ver los cambios

## 🎯 Ejemplo de Configuración Completa

```javascript
// 1. Crear o actualizar rol "admin" con el permiso email.send
{
  name: "admin",
  description: "Administrador del sistema",
  permissions: [
    "users.read",
    "users.create",
    "users.update",
    "roles.read",
    "roles.create",
    "roles.update",
    "email.send"  // ← Permiso para enviar emails
  ],
  active: true
}

// 2. Asignar el rol "admin" al usuario
{
  email: "admin@example.com",
  roleId: ObjectId("..."), // ID del rol "admin"
  active: true
}
```

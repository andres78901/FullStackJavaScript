# 🔐 Agregar Permiso permissions.manage

## 📝 Descripción

Este documento explica cómo agregar el permiso `permissions.manage` a los roles que necesiten acceder al módulo de administración de permisos.

## ✅ Opción 1: Script Automático (Recomendado)

Ejecuta el script que agrega automáticamente el permiso a los roles `admin` y `root`:

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run add-permissions-manage-permission
```

Este script:
- ✅ Conecta a MongoDB
- ✅ Busca los roles `admin` y `root`
- ✅ Agrega `permissions.manage` a cada rol si no lo tienen ya
- ✅ Muestra mensajes de confirmación

## 🔧 Opción 2: Manualmente desde MongoDB

### Paso 1: Conectar a MongoDB

```bash
mongosh mongodb://localhost:27017/pruebasnestjs
```

### Paso 2: Agregar el Permiso

```javascript
// Agregar a rol 'admin'
db.roles.updateOne(
  { name: 'admin' },
  { $addToSet: { permissions: 'permissions.manage' } }
);

// Agregar a rol 'root'
db.roles.updateOne(
  { name: 'root' },
  { $addToSet: { permissions: 'permissions.manage' } }
);

// Verificar que se agregó
db.roles.find({ name: { $in: ['admin', 'root'] } }, { name: 1, permissions: 1 });
```

## 🖥️ Opción 3: Desde el Módulo de Roles (GUI)

1. **Inicia sesión** como usuario con rol `admin` o `root`
2. **Ve al módulo "Roles y Privilegios"** desde el menú
3. **Edita el rol** que quieras (por ejemplo, `admin` o `root`)
4. **En el campo de permisos**, agrega: `permissions.manage`
5. **Guarda los cambios**

## ✅ Verificación

Para verificar que el permiso se agregó correctamente:

1. **Cierra sesión y vuelve a iniciar sesión** (los permisos se cargan al iniciar sesión)
2. **Verifica que aparece el ítem "Permisos"** en el menú lateral
3. **Haz clic en "Permisos"** y deberías poder acceder al módulo

## 🔄 Si el Permiso No Aparece

1. **Verifica que el permiso se agregó en la base de datos**:
   ```bash
   mongosh mongodb://localhost:27017/pruebasnestjs
   db.roles.findOne({ name: 'admin' }, { permissions: 1 })
   ```

2. **Cierra sesión y vuelve a iniciar sesión** (importante para recargar permisos)

3. **Verifica que tu usuario tiene el rol correcto asignado**

4. **Revisa los logs del backend** para ver si hay errores de permisos

## 📚 Notas

- El permiso debe estar exactamente como: `permissions.manage`
- Los cambios en roles requieren que el usuario vuelva a iniciar sesión para tomar efecto
- Puedes agregar este permiso a cualquier rol, no solo a `admin` y `root`

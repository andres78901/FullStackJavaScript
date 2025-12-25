# 🔐 Módulo de Administración de Permisos

## 📋 Descripción

Este módulo permite gestionar los permisos del sistema. Los administradores pueden crear, listar, editar y eliminar permisos que luego pueden ser asignados a roles.

## 🔑 Permiso Requerido

El módulo está protegido con el permiso: **`permissions.manage`**

## 🚀 Configuración Inicial

### Paso 1: Agregar el Permiso a Roles

Para que los usuarios puedan acceder al módulo de permisos, necesitas agregar el permiso `permissions.manage` a sus roles.

#### Opción A: Usando el Script (Recomendado)

Ejecuta el script que agrega el permiso a los roles `admin` y `root`:

```bash
cd /Users/andreslopez/Desktop/DevBackend/backend
npm run add-permissions-manage-permission
```

#### Opción B: Manualmente desde la Base de Datos

1. Conecta a MongoDB:
   ```bash
   mongosh mongodb://localhost:27017/pruebasnestjs
   ```

2. Actualiza los roles:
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
   ```

#### Opción C: Desde el Módulo de Roles (GUI)

1. Inicia sesión como administrador
2. Ve a "Roles y Privilegios" en el menú
3. Edita el rol que quieras (ej: admin, root)
4. Agrega el permiso `permissions.manage` a la lista de permisos
5. Guarda los cambios

## 📍 Ubicación del Módulo

### Backend

```
backend/src/
├── models/
│   └── permission.schema.ts       # Schema de Permission
├── dto/
│   ├── create-permission.dto.ts   # DTO para crear permiso
│   ├── update-permission.dto.ts   # DTO para actualizar permiso
│   └── permission-response.dto.ts # DTO de respuesta
└── permissions/
    ├── permissions.module.ts      # Módulo NestJS
    ├── permissions.service.ts     # Lógica de negocio
    └── permissions.controller.ts  # Endpoints REST
```

### Frontend

```
frontend/src/
├── services/
│   └── permissionService.ts       # Cliente API para permisos
└── pages/
    └── PermissionsManagement/
        ├── index.tsx              # Punto de entrada
        ├── PermissionsManagementView.tsx  # Componente de vista
        └── usePermissionsManagement.ts    # Lógica del hook
```

## 🔌 Endpoints de la API

### GET `/api/permissions`
- **Descripción**: Lista todos los permisos
- **Permiso requerido**: `permissions.manage`
- **Query params opcionales**: `page`, `size`

### GET `/api/permissions/:id`
- **Descripción**: Obtiene un permiso por ID
- **Permiso requerido**: `permissions.manage`

### POST `/api/permissions`
- **Descripción**: Crea un nuevo permiso
- **Permiso requerido**: `permissions.manage`
- **Body**: `{ name: string, description?: string, active?: boolean }`

### PUT `/api/permissions/:id`
- **Descripción**: Actualiza un permiso existente
- **Permiso requerido**: `permissions.manage`
- **Body**: `{ name?: string, description?: string, active?: boolean }`

### DELETE `/api/permissions/:id`
- **Descripción**: Elimina un permiso
- **Permiso requerido**: `permissions.manage`

## 💻 Uso del Módulo

### Crear un Permiso

1. Ve a "Permisos" en el menú lateral (requiere permiso `permissions.manage`)
2. Haz clic en "Crear Permiso"
3. Completa el formulario:
   - **Nombre**: Formato recomendado `entidad.accion` (ej: `users.read`, `roles.create`)
   - **Descripción**: Descripción de qué permite hacer este permiso
   - **Activo**: Marca si el permiso está activo
4. Haz clic en "Crear"

### Editar un Permiso

1. En la tabla de permisos, haz clic en el icono de editar (lápiz)
2. Modifica los campos necesarios
3. Haz clic en "Actualizar"

### Ver Detalles de un Permiso

1. En la tabla de permisos, haz clic en el icono de ver (ojo)
2. Se mostrará un diálogo con toda la información del permiso

### Eliminar un Permiso

1. En la tabla de permisos, haz clic en el icono de eliminar (papelera roja)
2. Confirma la eliminación en el diálogo
3. El permiso será eliminado permanentemente

## 📝 Convenciones para Nombres de Permisos

Se recomienda usar el formato: **`entidad.accion`**

Ejemplos:
- `users.read` - Leer usuarios
- `users.create` - Crear usuarios
- `users.update` - Actualizar usuarios
- `users.delete` - Eliminar usuarios
- `roles.read` - Leer roles
- `roles.create` - Crear roles
- `permissions.manage` - Gestionar permisos
- `email.send` - Enviar emails

## 🔒 Seguridad

- Todos los endpoints están protegidos con autenticación JWT
- Requieren el permiso `permissions.manage` para acceder
- Los permisos eliminados no afectan los roles que ya los tienen asignados (se mantienen como strings)
- No se puede eliminar un permiso si está siendo usado (esto es solo a nivel de datos, no hay validación de referencias)

## ⚠️ Notas Importantes

1. **Eliminar permisos**: Eliminar un permiso de la base de datos NO elimina las referencias en los roles. Los roles seguirán teniendo ese permiso en su array, pero como string. Es recomendable no eliminar permisos que estén en uso.

2. **Permisos vs Roles**: 
   - Los **permisos** son las acciones individuales (ej: `users.read`)
   - Los **roles** son colecciones de permisos asignados a usuarios
   - Para asignar permisos a roles, usa el módulo de "Roles y Privilegios"

3. **Sincronización**: Los permisos creados aquí están disponibles para ser asignados a roles, pero los roles que ya tienen permisos asignados como strings no se actualizan automáticamente. Necesitas asignar manualmente los nuevos permisos a los roles.

## 🎯 Flujo de Trabajo Recomendado

1. **Crear permisos** usando el módulo de Permisos
2. **Asignar permisos a roles** usando el módulo de Roles
3. **Asignar roles a usuarios** usando el módulo de Usuarios

## 📚 Referencias

- Ver documentación Swagger en: `http://localhost:3000/api` (cuando el backend esté corriendo)
- Los permisos se almacenan en la colección `permissions` de MongoDB
- Los roles referencian permisos como strings en el array `permissions`

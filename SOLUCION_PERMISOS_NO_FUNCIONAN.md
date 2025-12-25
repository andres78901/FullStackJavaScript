# 🔧 Solución: Los Módulos Asignados al Usuario No Funcionan

## 🔴 Problema

Los módulos/menús que deberían aparecer según los permisos del usuario no se están mostrando o no son accesibles.

## 🔍 Causas Posibles

1. **Permisos no actualizados en el frontend**: Si se agregaron nuevos permisos al rol del usuario, el frontend aún tiene los permisos antiguos en localStorage.

2. **Token JWT no incluye los nuevos permisos**: Los permisos se cargan cuando el usuario inicia sesión. Si se modificaron después, el token sigue teniendo los permisos antiguos.

3. **El usuario no tiene el rol asignado correctamente**.

## ✅ Soluciones

### Solución 1: Cerrar Sesión y Volver a Iniciar (Más Simple)

**Esta es la solución más rápida y recomendada:**

1. **Cierra sesión** en la aplicación
2. **Vuelve a iniciar sesión** con tu usuario
3. Los permisos se actualizarán automáticamente desde el servidor

**Por qué funciona**: Al iniciar sesión, el sistema:
- Genera un nuevo token JWT con los permisos actualizados del rol
- Obtiene el perfil del usuario desde el servidor
- Carga los permisos más recientes en el frontend

### Solución 2: Refrescar Permisos Manualmente

Si no quieres cerrar sesión, puedes refrescar los permisos manualmente (requiere agregar un botón en la UI):

```typescript
const { refreshPermissions } = useAuth();

// Llamar esta función para refrescar permisos
await refreshPermissions();
```

**Nota**: Esta función se agregó al `AuthContext` pero aún no hay una UI para ejecutarla.

### Solución 3: Verificar que el Usuario Tenga el Rol Asignado

1. Ve a **Administración de Usuarios** (`/admin/users`)
2. Verifica que tu usuario tenga el **rol correcto asignado**
3. Si no tiene rol, asígnalo
4. Cierra sesión y vuelve a iniciar

### Solución 4: Verificar que el Rol Tenga los Permisos Correctos

1. Ve a **Roles y Privilegios** (`/admin/roles`)
2. Selecciona el rol que tiene tu usuario
3. Verifica que el rol tenga los permisos necesarios:
   - `users.read` para ver Usuarios
   - `roles.read` para ver Roles
   - `email.send` para ver Enviar Email
4. Si faltan permisos, agrégalos
5. Cierra sesión y vuelve a iniciar

## 🔍 Verificación

Para verificar que los permisos están cargados correctamente:

1. **Abre la consola del navegador** (F12)
2. En la pestaña Console, escribe:
   ```javascript
   JSON.parse(localStorage.getItem('user')).permissions
   ```
3. Deberías ver un array con los permisos del usuario
4. Verifica que incluya los permisos esperados

**Ejemplo de salida esperada**:
```javascript
["users.read", "users.create", "roles.read", "email.send"]
```

## 🐛 Si el Problema Persiste

### 1. Verificar en el Backend

Verifica que el endpoint `/auth/profile` retorne los permisos correctos:

```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer TU_TOKEN_JWT"
```

Debería retornar algo como:
```json
{
  "code": 200,
  "message": "Perfil obtenido correctamente...",
  "data": {
    "id": "...",
    "email": "...",
    "permissions": ["users.read", "roles.read", "email.send"],
    "roleName": "admin"
  }
}
```

### 2. Verificar el Rol en la Base de Datos

```javascript
// En MongoDB
use tu_base_de_datos
db.users.findOne({ email: "tu-email@example.com" })
// Verifica el roleId

db.roles.findOne({ _id: ObjectId("el-roleId-del-usuario") })
// Verifica que tenga los permisos correctos
```

### 3. Limpiar localStorage y Reiniciar

Si nada funciona:

1. Abre la consola del navegador (F12)
2. Ejecuta:
   ```javascript
   localStorage.clear()
   ```
3. Recarga la página (F5)
4. Inicia sesión nuevamente

## 📝 Notas Importantes

- **Los permisos se cargan al iniciar sesión**: Cualquier cambio en los permisos del rol requiere que el usuario cierre sesión y vuelva a iniciar.

- **Los tokens JWT no se actualizan automáticamente**: Si cambias los permisos de un rol, los tokens existentes seguirán teniendo los permisos antiguos hasta que se genere un nuevo token.

- **Los permisos vienen del rol**: El sistema no almacena permisos directamente en el usuario, sino que los obtiene del rol asignado.

- **Verificación en tiempo real**: El backend siempre verifica los permisos del rol actual del usuario, no los del token. Por eso aunque el frontend muestre permisos antiguos, el backend los validará correctamente.

## 🔄 Flujo Normal

1. Usuario inicia sesión → Se genera token JWT
2. Se obtiene el perfil del usuario → Se cargan permisos del rol
3. Permisos se guardan en localStorage y en el estado de React
4. El menú y las rutas verifican los permisos del estado
5. Si se cambian los permisos del rol → Usuario debe cerrar sesión y volver a iniciar

# 🔐 Sistema de Autenticación - Frontend

Este documento describe el sistema de autenticación implementado en el frontend.

## 📋 Estructura

```
src/
├── config/
│   └── axios.ts              # Configuración de axios con interceptores JWT
├── contexts/
│   └── AuthContext.tsx      # Contexto de autenticación (React Context)
├── services/
│   └── authService.ts        # Servicio de autenticación
├── components/
│   └── auth/
│       ├── Login.tsx         # Componente de login
│       ├── Register.tsx      # Componente de registro
│       └── ProtectedRoute.tsx # Componente para proteger rutas
└── pages/
    └── Home.tsx              # Página principal protegida
```

## 🚀 Instalación

Primero, instala las dependencias necesarias:

```bash
cd frontend
npm install
```

## ⚙️ Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto `frontend/`:

```env
VITE_API_URL=http://localhost:3000
```

## 🔑 Funcionalidades

### 1. Interceptor de Axios (`config/axios.ts`)

- **Request Interceptor**: Agrega automáticamente el token JWT a todas las peticiones
- **Response Interceptor**: Maneja errores 401 y renueva tokens automáticamente

### 2. Contexto de Autenticación (`contexts/AuthContext.tsx`)

Proporciona:
- `user`: Usuario actual autenticado
- `loading`: Estado de carga
- `login(email, password)`: Función para iniciar sesión
- `register(email, password)`: Función para registrar usuario
- `logout()`: Función para cerrar sesión
- `isAuthenticated`: Boolean que indica si el usuario está autenticado

### 3. Servicio de Autenticación (`services/authService.ts`)

Métodos disponibles:
- `register(registerData)`: Registra un nuevo usuario
- `login(loginData)`: Inicia sesión
- `refreshToken(refreshToken)`: Renueva el access token
- `getProfile()`: Obtiene el perfil del usuario autenticado
- `logout()`: Cierra sesión
- `isAuthenticated()`: Verifica si hay un token guardado
- `getStoredUser()`: Obtiene el usuario del localStorage

### 4. Componentes de Autenticación

#### Login (`components/auth/Login.tsx`)
- Formulario de inicio de sesión
- Validación de campos
- Manejo de errores
- Redirección automática después del login

#### Register (`components/auth/Register.tsx`)
- Formulario de registro
- Validación de contraseñas (coincidencia y longitud mínima)
- Validación de formato de email
- Manejo de errores

#### ProtectedRoute (`components/auth/ProtectedRoute.tsx`)
- Protege rutas que requieren autenticación
- Redirige al login si el usuario no está autenticado
- Muestra loading mientras verifica la autenticación

## 📱 Uso

### Usar el contexto de autenticación

```tsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth();

  const handleLogin = async () => {
    try {
      await login('usuario@example.com', 'password123');
      // Usuario autenticado exitosamente
    } catch (error) {
      // Manejar error
    }
  };

  return (
    <div>
      {isAuthenticated ? (
        <p>Bienvenido, {user?.email}</p>
      ) : (
        <button onClick={handleLogin}>Iniciar Sesión</button>
      )}
    </div>
  );
}
```

### Proteger una ruta

```tsx
import { ProtectedRoute } from './components/auth';
import MyProtectedPage from './pages/MyProtectedPage';

<Route
  path="/protected"
  element={
    <ProtectedRoute>
      <MyProtectedPage />
    </ProtectedRoute>
  }
/>
```

### Usar el servicio de autenticación directamente

```tsx
import { authService } from './services/authService';

// Registrar usuario
const response = await authService.register({
  email: 'usuario@example.com',
  password: 'password123',
});

// Los tokens se guardan automáticamente en localStorage
```

### Usar apiClient para peticiones autenticadas

```tsx
import apiClient from './config/axios';

// El token se agrega automáticamente a la petición
const response = await apiClient.get('/auth/profile');
```

## 🔄 Flujo de Autenticación

1. **Registro/Login**:
   - Usuario completa el formulario
   - Se envía la petición al backend
   - Se reciben los tokens (access y refresh)
   - Los tokens se guardan en localStorage
   - El usuario se guarda en el contexto

2. **Peticiones Autenticadas**:
   - El interceptor agrega automáticamente el token JWT
   - Si el token expira (401), se intenta renovar con el refresh token
   - Si la renovación falla, se redirige al login

3. **Logout**:
   - Se eliminan los tokens del localStorage
   - Se limpia el contexto de autenticación
   - Se redirige al login

## 🛡️ Seguridad

- Los tokens se almacenan en `localStorage`
- El interceptor maneja automáticamente la renovación de tokens
- Las rutas protegidas verifican la autenticación antes de renderizar
- Los tokens se eliminan automáticamente en caso de error

## 📝 Notas

- El interceptor usa `axios` directamente para el refresh token para evitar loops infinitos
- Los tokens se renuevan automáticamente cuando expiran
- Si el refresh token expira, el usuario es redirigido al login automáticamente

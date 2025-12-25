import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PermissionRoute from './components/auth/PermissionRoute';
import Home from './pages/Home';
import UsersManagement from './pages/UsersManagement';
import RolesManagement from './pages/RolesManagement';
import PermissionsManagement from './pages/PermissionsManagement';
import EmailSender from './pages/EmailSender';

/**
 * Componente principal de la aplicación
 * Maneja el enrutamiento y la protección de rutas
 */
function App() {
  const { isAuthenticated, loading } = useAuth();

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return null; // O un componente de loading
  }

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
      />

      {/* Rutas protegidas */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      {/* Rutas de administración */}
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute>
            <PermissionRoute requiredPermission="users.read">
              <UsersManagement />
            </PermissionRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/roles"
        element={
          <ProtectedRoute>
            <PermissionRoute requiredPermission="roles.read">
              <RolesManagement />
            </PermissionRoute>
          </ProtectedRoute>
        }
      />

      {/* Ruta de gestión de permisos - Requiere permiso permissions.manage */}
      <Route
        path="/admin/permissions"
        element={
          <ProtectedRoute>
            <PermissionRoute requiredPermission="permissions.manage">
              <PermissionsManagement />
            </PermissionRoute>
          </ProtectedRoute>
        }
      />

      {/* Ruta de envío de emails - Requiere permiso email.send */}
      <Route
        path="/admin/email"
        element={
          <ProtectedRoute>
            <PermissionRoute requiredPermission="email.send">
              <EmailSender />
            </PermissionRoute>
          </ProtectedRoute>
        }
      />

      {/* Redirigir cualquier ruta desconocida a home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

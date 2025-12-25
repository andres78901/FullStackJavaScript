import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { useAuth } from '../../contexts/AuthContext';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Componente que protege rutas que requieren permisos específicos
 * Redirige a home si el usuario no tiene los permisos necesarios
 */
interface PermissionRouteProps {
  children: ReactNode;
  requiredPermission: string;
  fallbackPath?: string;
}

const PermissionRoute: React.FC<PermissionRouteProps> = ({
  children,
  requiredPermission,
  fallbackPath = '/',
}) => {
  const { hasPermission, permissions } = usePermissions();
  const { loading } = useAuth();

  // Si aún se está cargando la autenticación, mostrar loading
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography variant="body2" color="text.secondary">
          Cargando...
        </Typography>
      </Box>
    );
  }

  // Si aún no se han cargado los permisos (usuario autenticado pero permisos undefined), mostrar loading
  if (permissions === undefined) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography variant="body2" color="text.secondary">
          Verificando permisos...
        </Typography>
      </Box>
    );
  }

  // Si no tiene el permiso requerido, redirigir
  if (!hasPermission(requiredPermission)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default PermissionRoute;

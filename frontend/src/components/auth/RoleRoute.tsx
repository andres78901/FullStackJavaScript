import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Box, CircularProgress, Typography } from '@mui/material';
import { isAdminOrRoot } from '../../utils/roleHelper';

/**
 * Componente que protege rutas que requieren rol admin o root
 * Redirige a home si el usuario no tiene el rol necesario
 */
interface RoleRouteProps {
  children: ReactNode;
  fallbackPath?: string;
}

const RoleRoute: React.FC<RoleRouteProps> = ({
  children,
  fallbackPath = '/',
}) => {
  const { user, loading } = useAuth();
  const userIsAdminOrRoot = isAdminOrRoot(user);

  // Si aún se está cargando el usuario, mostrar loading
  if (loading || !user) {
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

  if (!userIsAdminOrRoot) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};

export default RoleRoute;

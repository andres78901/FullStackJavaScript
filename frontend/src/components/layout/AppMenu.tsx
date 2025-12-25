import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  Toolbar,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Home as HomeIcon,
  People as PeopleIcon,
  Security as SecurityIcon,
  Lock as LockIcon,
  Email as EmailIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';

const DRAWER_WIDTH = 280;

interface AppMenuProps {
  open: boolean;
  onClose: () => void;
}

function AppMenu({ open, onClose }: AppMenuProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { hasPermission, permissions } = usePermissions();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const menuItems = [
    {
      label: 'Inicio',
      icon: <HomeIcon />,
      path: '/',
      permission: null, // Siempre visible
    },
    {
      label: 'Usuarios',
      icon: <PeopleIcon />,
      path: '/admin/users',
      permission: 'users.read',
    },
    {
      label: 'Roles y Privilegios',
      icon: <SecurityIcon />,
      path: '/admin/roles',
      permission: 'roles.read',
    },
    {
      label: 'Permisos',
      icon: <LockIcon />,
      path: '/admin/permissions',
      permission: 'permissions.manage',
    },
    {
      label: 'Enviar Email',
      icon: <EmailIcon />,
      path: '/admin/email',
      permission: 'email.send', // Requiere permiso email.send
    },
  ];

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      onClose();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header del Drawer */}
      <Toolbar
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 2,
        }}
      >
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600 }}>
          Sistema de Gestión
        </Typography>
        {isMobile && (
          <IconButton onClick={onClose} edge="end">
            <CloseIcon />
          </IconButton>
        )}
      </Toolbar>
      <Divider />

      {/* Información del Usuario */}
      <Box
        sx={{
          p: 2,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 500, opacity: 0.9 }}>
            Usuario
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
            {user?.email || 'No identificado'}
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* Menú de Navegación */}
      <List sx={{ flexGrow: 1, pt: 2 }}>
        <Typography
          variant="overline"
          sx={{
            px: 3,
            py: 1,
            fontSize: '0.7rem',
            fontWeight: 600,
            color: 'text.secondary',
            letterSpacing: 1,
          }}
        >
          Navegación
        </Typography>
        {menuItems.map((item) => {
          // Verificar permisos si se requiere
          // Solo ocultar si el permiso está definido y el usuario no lo tiene
          if (item.permission) {
            // Si los permisos aún no se han cargado, no mostrar el item
            if (permissions === undefined || !hasPermission(item.permission)) {
              return null;
            }
          }

          const isActive = location.pathname === item.path;

          return (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isActive}
                sx={{
                  mx: 1,
                  mb: 0.5,
                  borderRadius: 2,
                  minHeight: 48,
                  transition: 'all 0.2s',
                  '&:hover': {
                    transform: 'translateX(4px)',
                    bgcolor: 'action.hover',
                  },
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    boxShadow: 2,
                    '&:hover': {
                      bgcolor: 'primary.dark',
                      transform: 'translateX(4px)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.contrastText',
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive ? 'primary.contrastText' : 'inherit',
                    minWidth: 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.95rem',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ my: 1 }} />

      {/* Botón de Cerrar Sesión */}
      <List sx={{ pb: 2 }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              mx: 1,
              mb: 1,
              borderRadius: 2,
              minHeight: 48,
              color: 'error.main',
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: 'error.light',
                color: 'error.contrastText',
                transform: 'translateX(4px)',
              },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <CloseIcon />
            </ListItemIcon>
            <ListItemText
              primary="Cerrar Sesión"
              primaryTypographyProps={{
                fontWeight: 500,
              }}
            />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          anchor="left"
          open={open}
          onClose={onClose}
          variant="temporary"
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <>
          {/* Overlay oscuro */}
          {open && (
            <Box
              sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                bgcolor: 'rgba(0, 0, 0, 0.5)',
                zIndex: (theme) => theme.zIndex.drawer - 1,
                display: { xs: 'none', md: 'block' },
                animation: 'fadeIn 0.2s ease-in-out',
                '@keyframes fadeIn': {
                  from: { opacity: 0 },
                  to: { opacity: 1 },
                },
              }}
              onClick={onClose}
            />
          )}
          {/* Drawer como modal en desktop */}
          <Drawer
            anchor="left"
            open={open}
            onClose={onClose}
            variant="temporary"
            hideBackdrop={false}
            ModalProps={{
              keepMounted: true,
            }}
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
                position: 'relative',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        </>
      )}
    </>
  );
}

export default AppMenu;

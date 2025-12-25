import { AppBar as MuiAppBar, Toolbar, Typography, IconButton } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';

interface AppBarProps {
  onMenuClick: () => void;
  title?: string;
}

function AppBar({ onMenuClick, title = 'Sistema de Gestión' }: AppBarProps) {
  return (
    <MuiAppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: 2,
      }}
    >
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="Abrir menú de navegación"
          aria-expanded="false"
          edge="start"
          onClick={onMenuClick}
          sx={{ mr: 2, '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' } }}
        >
          <MenuIcon />
        </IconButton>
        <Typography
          variant="h6"
          noWrap
          component="div"
          sx={{
            flexGrow: 1,
            fontWeight: 600,
            letterSpacing: 0.5,
          }}
        >
          {title}
        </Typography>
      </Toolbar>
    </MuiAppBar>
  );
}

export default AppBar;

import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import AppMenu from '../../components/layout/AppMenu';
import AppBar from '../../components/layout/AppBar';
import { User, CreateUserData } from '../../services/userService';
import { Role } from '../../services/roleService';
import { usePermissions } from '../../hooks/usePermissions';

interface UsersManagementViewProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  users: User[];
  roles: Role[];
  loading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  dialogOpen: boolean;
  viewDialogOpen: boolean;
  selectedUser: User | null;
  formData: CreateUserData;
  setFormData: (data: CreateUserData) => void;
  isEdit: boolean;
  handleOpenCreate: () => void;
  handleOpenEdit: (user: User) => void;
  handleOpenView: (user: User) => void;
  handleClose: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleDelete: (user: User) => Promise<void>;
}

export default function UsersManagementView(props: UsersManagementViewProps) {
  const {
    menuOpen,
    setMenuOpen,
    users,
    roles,
    loading,
    error,
    setError,
    dialogOpen,
    viewDialogOpen,
    selectedUser,
    formData,
    setFormData,
    isEdit,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleClose,
    handleSubmit,
    handleDelete,
  } = props;

  const { hasPermission } = usePermissions();

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar onMenuClick={() => setMenuOpen(!menuOpen)} title="Administración de Usuarios" />
      <AppMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: '100%',
          mt: { xs: 7, md: 8 },
        }}
      >
        <Container maxWidth="lg" sx={{ py: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4" component="h1">
              Gestión de Usuarios
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
              Crear Usuario
            </Button>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Paper>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Email</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Fecha Creación</TableCell>
                    <TableCell align="right">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No hay usuarios registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          {user.roleName ? (
                            <Chip label={user.roleName} size="small" />
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Sin rol
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.active ? 'Activo' : 'Inactivo'}
                            color={user.active ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenView(user)}
                            color="primary"
                            aria-label="Ver usuario"
                          >
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(user)}
                            color="primary"
                            aria-label="Editar usuario"
                          >
                            <EditIcon />
                          </IconButton>
                          {hasPermission('users.delete') && (
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(user)}
                              color="error"
                              aria-label="Eliminar usuario"
                            >
                              <DeleteIcon />
                            </IconButton>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Dialog de Crear/Editar */}
          <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{isEdit ? 'Editar Usuario' : 'Crear Usuario'}</Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <form onSubmit={handleSubmit}>
              <DialogContent>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  margin="normal"
                />
                <TextField
                  fullWidth
                  label={isEdit ? 'Nueva Contraseña (dejar vacío para mantener)' : 'Contraseña'}
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!isEdit}
                  margin="normal"
                />
                <FormControl fullWidth margin="normal">
                  <InputLabel>Rol</InputLabel>
                  <Select
                    value={formData.roleId || ''}
                    onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                    label="Rol"
                  >
                    <MenuItem value="">Sin rol</MenuItem>
                    {roles.map((role) => (
                      <MenuItem key={role.id} value={role.id}>
                        {role.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.active ?? true}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    />
                  }
                  label="Activo"
                  sx={{ mt: 2 }}
                />
              </DialogContent>
              <DialogActions>
                <Button onClick={handleClose}>Cancelar</Button>
                <Button type="submit" variant="contained">
                  {isEdit ? 'Actualizar' : 'Crear'}
                </Button>
              </DialogActions>
            </form>
          </Dialog>

          {/* Dialog de Ver */}
          <Dialog open={viewDialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Detalles del Usuario</Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent>
              {selectedUser && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedUser.email}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Rol
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedUser.roleName || 'Sin rol'}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Estado
                  </Typography>
                  <Chip
                    label={selectedUser.active ? 'Activo' : 'Inactivo'}
                    color={selectedUser.active ? 'success' : 'default'}
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="subtitle2" color="text.secondary">
                    Fecha de Creación
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {new Date(selectedUser.createdAt).toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Última Actualización
                  </Typography>
                  <Typography variant="body1">{new Date(selectedUser.updatedAt).toLocaleString()}</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose}>Cerrar</Button>
              {selectedUser && (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => {
                    handleClose();
                    handleOpenEdit(selectedUser);
                  }}
                >
                  Editar
                </Button>
              )}
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </Box>
  );
}

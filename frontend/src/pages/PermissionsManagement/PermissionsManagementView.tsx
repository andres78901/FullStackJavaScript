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
import { Permission, CreatePermissionData } from '../../services/permissionService';
import { usePermissions } from '../../hooks/usePermissions';

interface PermissionsManagementViewProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  permissions: Permission[];
  loading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  dialogOpen: boolean;
  viewDialogOpen: boolean;
  selectedPermission: Permission | null;
  formData: CreatePermissionData;
  setFormData: (data: CreatePermissionData) => void;
  isEdit: boolean;
  handleOpenCreate: () => void;
  handleOpenEdit: (permission: Permission) => void;
  handleOpenView: (permission: Permission) => void;
  handleClose: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleDelete: (permission: Permission) => Promise<void>;
}

export default function PermissionsManagementView(props: PermissionsManagementViewProps) {
  const {
    menuOpen,
    setMenuOpen,
    permissions,
    loading,
    error,
    setError,
    dialogOpen,
    viewDialogOpen,
    selectedPermission,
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
      <AppBar onMenuClick={() => setMenuOpen(!menuOpen)} title="Administración de Permisos" />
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
              Gestión de Permisos
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
              Crear Permiso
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
                    <TableCell>Nombre</TableCell>
                    <TableCell>Descripción</TableCell>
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
                  ) : permissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No hay permisos registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    permissions.map((permission) => (
                      <TableRow key={permission.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {permission.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {permission.description || (
                            <Typography variant="body2" color="text.secondary">
                              Sin descripción
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={permission.active ? 'Activo' : 'Inactivo'}
                            color={permission.active ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{new Date(permission.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenView(permission)}
                            color="primary"
                            aria-label="Ver permiso"
                          >
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(permission)}
                            color="primary"
                            aria-label="Editar permiso"
                          >
                            <EditIcon />
                          </IconButton>
                          {hasPermission('permissions.manage') && (
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(permission)}
                              color="error"
                              aria-label="Eliminar permiso"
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
                <Typography variant="h6">{isEdit ? 'Editar Permiso' : 'Crear Permiso'}</Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <form onSubmit={handleSubmit}>
              <DialogContent>
                <TextField
                  fullWidth
                  label="Nombre del Permiso"
                  placeholder="Ej: users.read, roles.create, permissions.manage"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  margin="normal"
                  helperText="Formato recomendado: entidad.accion (ej: users.read, roles.create)"
                />
                <TextField
                  fullWidth
                  label="Descripción"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  multiline
                  rows={3}
                  margin="normal"
                  helperText="Describe qué permite hacer este permiso"
                />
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
                <Typography variant="h6">Detalles del Permiso</Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent>
              {selectedPermission && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Nombre
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedPermission.name}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Descripción
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedPermission.description || 'Sin descripción'}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Estado
                  </Typography>
                  <Chip
                    label={selectedPermission.active ? 'Activo' : 'Inactivo'}
                    color={selectedPermission.active ? 'success' : 'default'}
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="subtitle2" color="text.secondary">
                    Fecha de Creación
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {new Date(selectedPermission.createdAt).toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Última Actualización
                  </Typography>
                  <Typography variant="body1">{new Date(selectedPermission.updatedAt).toLocaleString()}</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose}>Cerrar</Button>
              {selectedPermission && (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => {
                    handleClose();
                    handleOpenEdit(selectedPermission);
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

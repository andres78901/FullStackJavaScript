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
  Autocomplete,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import AppMenu from '../../components/layout/AppMenu';
import AppBar from '../../components/layout/AppBar';
import { Role, CreateRoleData } from '../../services/roleService';

interface RolesManagementViewProps {
  hasPermission: (permission: string) => boolean;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  roles: Role[];
  loading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  dialogOpen: boolean;
  viewDialogOpen: boolean;
  deleteDialogOpen: boolean;
  selectedRole: Role | null;
  formData: CreateRoleData;
  setFormData: (data: CreateRoleData) => void;
  isEdit: boolean;
  permissionInput: string;
  setPermissionInput: (input: string) => void;
  availablePermissions: string[];
  loadingPermissions: boolean;
  handleOpenCreate: () => void;
  handleOpenEdit: (role: Role) => void;
  handleOpenView: (role: Role) => void;
  handleOpenDelete: (role: Role) => void;
  handleClose: () => void;
  handleAddPermission: () => void;
  handleRemovePermission: (permission: string) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleDelete: () => Promise<void>;
}

export default function RolesManagementView(props: RolesManagementViewProps) {
  const {
    hasPermission,
    menuOpen,
    setMenuOpen,
    roles,
    loading,
    error,
    setError,
    dialogOpen,
    viewDialogOpen,
    deleteDialogOpen,
    selectedRole,
    formData,
    setFormData,
    isEdit,
    permissionInput,
    setPermissionInput,
    availablePermissions,
    loadingPermissions,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleOpenDelete,
    handleClose,
    handleAddPermission,
    handleRemovePermission,
    handleSubmit,
    handleDelete,
  } = props;

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar onMenuClick={() => setMenuOpen(!menuOpen)} title="Administración de Roles y Privilegios" />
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
              Gestión de Roles y Privilegios
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
              Crear Rol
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
                    <TableCell>Permisos</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Fecha Creación</TableCell>
                    <TableCell align="right">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : roles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No hay roles registrados
                      </TableCell>
                    </TableRow>
                  ) : (
                    roles.map((role) => (
                      <TableRow key={role.id}>
                        <TableCell>{role.name}</TableCell>
                        <TableCell>
                          {role.description || (
                            <Typography variant="body2" color="text.secondary">
                              Sin descripción
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {role.permissions.length > 0 ? (
                              role.permissions.slice(0, 3).map((permission) => (
                                <Chip key={permission} label={permission} size="small" variant="outlined" />
                              ))
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                Sin permisos
                              </Typography>
                            )}
                            {role.permissions.length > 3 && (
                              <Chip label={`+${role.permissions.length - 3} más`} size="small" variant="outlined" />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={role.active ? 'Activo' : 'Inactivo'}
                            color={role.active ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{new Date(role.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => handleOpenView(role)} color="primary">
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleOpenEdit(role)} color="primary">
                            <EditIcon />
                          </IconButton>
                          {hasPermission('roles.delete') && (
                            <IconButton size="small" onClick={() => handleOpenDelete(role)} color="error">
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
          <Dialog open={dialogOpen} onClose={handleClose} maxWidth="md" fullWidth>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{isEdit ? 'Editar Rol' : 'Crear Rol'}</Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <form onSubmit={handleSubmit}>
              <DialogContent>
                <TextField
                  fullWidth
                  label="Nombre del Rol"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  margin="normal"
                />
                <TextField
                  fullWidth
                  label="Descripción"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  multiline
                  rows={3}
                  margin="normal"
                />
                <Box sx={{ mt: 2, mb: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Permisos
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Autocomplete
                      freeSolo
                      options={availablePermissions}
                      value={permissionInput}
                      loading={loadingPermissions}
                      onChange={(_, newValue) => {
                        if (typeof newValue === 'string') {
                          setPermissionInput(newValue);
                        }
                      }}
                      onInputChange={(_, newInputValue) => {
                        setPermissionInput(newInputValue);
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Agregar permiso"
                          placeholder={
                            loadingPermissions
                              ? 'Cargando permisos...'
                              : availablePermissions.length > 0
                              ? 'Escribe un permiso o selecciona uno'
                              : 'Escribe un permiso (no hay permisos disponibles)'
                          }
                          size="small"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddPermission();
                            }
                          }}
                        />
                      )}
                      sx={{ flexGrow: 1 }}
                    />
                    <Button variant="outlined" onClick={handleAddPermission} disabled={!permissionInput.trim()}>
                      Agregar
                    </Button>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {formData.permissions?.map((permission) => (
                      <Chip
                        key={permission}
                        label={permission}
                        onDelete={() => handleRemovePermission(permission)}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                    {(!formData.permissions || formData.permissions.length === 0) && (
                      <Typography variant="body2" color="text.secondary">
                        No hay permisos asignados
                      </Typography>
                    )}
                  </Box>
                </Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.active ?? true}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    />
                  }
                  label="Activo"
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
                <Typography variant="h6">Detalles del Rol</Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent>
              {selectedRole && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Nombre
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedRole.name}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Descripción
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedRole.description || 'Sin descripción'}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Permisos ({selectedRole.permissions.length})
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    {selectedRole.permissions.length > 0 ? (
                      selectedRole.permissions.map((permission) => (
                        <Chip key={permission} label={permission} size="small" variant="outlined" />
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Sin permisos
                      </Typography>
                    )}
                  </Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Estado
                  </Typography>
                  <Chip
                    label={selectedRole.active ? 'Activo' : 'Inactivo'}
                    color={selectedRole.active ? 'success' : 'default'}
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="subtitle2" color="text.secondary">
                    Fecha de Creación
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {new Date(selectedRole.createdAt).toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Última Actualización
                  </Typography>
                  <Typography variant="body1">{new Date(selectedRole.updatedAt).toLocaleString()}</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose}>Cerrar</Button>
              {selectedRole && (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => {
                    handleClose();
                    handleOpenEdit(selectedRole);
                  }}
                >
                  Editar
                </Button>
              )}
            </DialogActions>
          </Dialog>

          {/* Dialog de Confirmación de Eliminación */}
          <Dialog open={deleteDialogOpen} onClose={handleClose} maxWidth="xs" fullWidth>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" component="span">
                  Confirmar Eliminación
                </Typography>
                <IconButton onClick={handleClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Typography variant="body1" paragraph>
                ¿Estás seguro de que deseas eliminar el rol?
              </Typography>
              {selectedRole && (
                <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Rol a eliminar:
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedRole.name}
                  </Typography>
                  {selectedRole.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {selectedRole.description}
                    </Typography>
                  )}
                </Box>
              )}
              <Alert severity="warning" sx={{ mt: 2 }}>
                Esta acción no se puede revertir. Los usuarios con este rol perderán sus permisos asociados.
              </Alert>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button size="small" onClick={handleClose}>
                No, Cancelar
              </Button>
              <Button size="small" variant="contained" color="error" startIcon={<DeleteIcon />} onClick={handleDelete}>
                Sí, Eliminar
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </Box>
  );
}

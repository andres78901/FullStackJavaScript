import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Card,
  CardContent,
  CardActions,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Divider,
  Pagination,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Visibility as VisibilityIcon,
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
} from '@mui/icons-material'
import { usePermissions } from '../../hooks/usePermissions'
import AppMenu from '../../components/layout/AppMenu'
import AppBar from '../../components/layout/AppBar'
import { Example } from './useHome'
import './Home.css'

interface HomeViewProps {
  menuOpen: boolean
  setMenuOpen: (open: boolean) => void
  count: number
  error: string | null
  setError: (error: string | null) => void
  formData: { name: string; description: string; active: boolean }
  setFormData: (data: { name: string; description: string; active: boolean }) => void
  searchFilter: string
  setSearchFilter: (filter: string) => void
  loading: boolean
  resources: Example[]
  filteredResources: Example[]
  filteredCount: number
  paginatedResources: Example[]
  totalPages: number
  page: number
  pageSize: number
  expandedCards: { [key: string]: boolean }
  viewModalOpen: boolean
  editModalOpen: boolean
  deleteModalOpen: boolean
  selectedResource: Example | null
  handleCreate: (e: React.FormEvent) => Promise<void>
  handleEditSubmit: (e: React.FormEvent) => Promise<void>
  handleDelete: () => Promise<void>
  handlePageChange: (_event: React.ChangeEvent<unknown>, value: number) => void
  handlePageSizeChange: (event: any) => void
  fetchResources: () => Promise<void>
  openViewModal: (resource: Example) => void
  openEditModal: (resource: Example) => void
  openDeleteModal: (resource: Example) => void
  closeAllModals: () => void
  toggleCardExpand: (id: string) => void
  truncateText: (text: string, maxLength?: number) => string
}

export default function HomeView(props: HomeViewProps) {
  const { hasPermission } = usePermissions()
  const {
    menuOpen,
    setMenuOpen,
    count,
    error,
    setError,
    formData,
    setFormData,
    searchFilter,
    setSearchFilter,
    loading,
    resources,
    filteredResources,
    filteredCount,
    paginatedResources,
    totalPages,
    page,
    pageSize,
    expandedCards,
    viewModalOpen,
    editModalOpen,
    deleteModalOpen,
    selectedResource,
    handleCreate,
    handleEditSubmit,
    handleDelete,
    handlePageChange,
    handlePageSizeChange,
    fetchResources,
    openViewModal,
    openEditModal,
    openDeleteModal,
    closeAllModals,
    toggleCardExpand,
    truncateText,
  } = props

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar onMenuClick={() => setMenuOpen(!menuOpen)} title="Gestión de Recursos" />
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
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h1" color="primary" gutterBottom>
              Frontend - DevBackend
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Total de registros: {count}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {hasPermission('resources.create') && (
            <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
              <Typography variant="h2" color="primary" gutterBottom>
                Crear Nuevo Recurso
              </Typography>
              <Box
                component="form"
                onSubmit={handleCreate}
                sx={{ mt: 2 }}
                data-lpignore="true"
                data-1p-ignore="true"
                data-bwignore="true"
                data-dashlane-ignore="true"
                data-form-type="other"
                autoComplete="off"
              >
                <Stack spacing={2}>
                  <TextField
                    label="Nombre"
                    placeholder="Nombre del recurso"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    fullWidth
                    variant="outlined"
                    autoComplete="off"
                    name="resource-name"
                    id="resource-name-input"
                  />
                  <TextField
                    label="Descripción"
                    placeholder="Descripción del recurso"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    fullWidth
                    variant="outlined"
                    multiline
                    rows={3}
                    autoComplete="off"
                    name="resource-description"
                    id="resource-description-input"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.active}
                        onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      />
                    }
                    label="Activo"
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<AddIcon />}
                    size="small"
                    fullWidth
                  >
                    Crear Recurso
                  </Button>
                </Stack>
              </Box>
            </Paper>
          )}

          <Paper elevation={2} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h2" color="primary">
                Recursos ({searchFilter ? filteredCount : count})
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={fetchResources}
                disabled={loading}
                sx={{ minWidth: 'auto' }}
              >
                Actualizar
              </Button>
            </Box>
            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Buscar en todos los campos..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value.toLowerCase())}
                autoComplete="off"
                name="search-filter"
                id="search-filter-input"
                InputProps={{
                  startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
                }}
              />
            </Box>
            {loading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
                <CircularProgress size={60} sx={{ mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  Cargando recursos...
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(3, 1fr)',
                    lg: 'repeat(3, 1fr)',
                    xl: 'repeat(4, 1fr)',
                  },
                  gap: { xs: 2, sm: 2.5, md: 3, lg: 3.5 },
                  mt: 2,
                  width: '100%',
                  alignContent: 'start',
                }}
              >
                {resources.length === 0 ? (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 8,
                      gridColumn: '1 / -1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '200px',
                    }}
                  >
                    <Typography variant="body1" color="text.secondary">
                      No hay recursos disponibles. Crea uno nuevo para comenzar.
                    </Typography>
                  </Box>
                ) : filteredResources.length === 0 ? (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 8,
                      gridColumn: '1 / -1',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '200px',
                      gap: 2,
                    }}
                  >
                    <Typography variant="body1" color="text.secondary">
                      No se encontraron recursos que coincidan con "{searchFilter}"
                    </Typography>
                    <Button variant="outlined" size="small" onClick={() => setSearchFilter('')}>
                      Limpiar filtro
                    </Button>
                  </Box>
                ) : (
                  paginatedResources.map((resource) => {
                    const isExpanded = expandedCards[resource._id] || false
                    const description = resource.description || 'Sin descripción'
                    const shouldTruncate = description.length > 100

                    return (
                      <Box
                        key={resource._id}
                        sx={{
                          width: '100%',
                          minWidth: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%',
                        }}
                      >
                        <Card
                          sx={{
                            height: '100%',
                            minHeight: { xs: 'auto', sm: '380px', md: '400px', lg: '420px' },
                            maxHeight: { xs: 'none', sm: '500px', md: '520px', lg: '540px' },
                            display: 'flex',
                            flexDirection: 'column',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            m: 0,
                            p: 0,
                            borderRadius: { xs: 2, sm: 2.5, md: 3 },
                            overflow: 'hidden',
                            boxShadow: { xs: 2, md: 3 },
                            '&:hover': {
                              transform: 'translateY(-6px)',
                              boxShadow: { xs: 4, md: 8 },
                            },
                          }}
                        >
                          <CardContent
                            sx={{
                              flexGrow: 1,
                              display: 'flex',
                              flexDirection: 'column',
                              overflow: 'hidden',
                              p: { xs: 2, sm: 2.5, md: 3 },
                              m: 0,
                              '&:last-child': {
                                paddingBottom: { xs: 2, sm: 2.5, md: 3 },
                              },
                            }}
                          >
                            <Typography
                              variant="h3"
                              sx={{
                                fontWeight: 600,
                                fontSize: { xs: '1.25rem', sm: '1.35rem', md: '1.5rem' },
                                wordBreak: 'break-word',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                m: 0,
                                mb: 1.5,
                                lineHeight: 1.3,
                              }}
                            >
                              {resource.name}
                            </Typography>

                            <Box
                              sx={{
                                flexGrow: 1,
                                mb: 2,
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                minHeight: { xs: '60px', sm: '80px', md: '100px' },
                                m: 0,
                              }}
                            >
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                  wordBreak: 'break-word',
                                  overflow: isExpanded ? 'visible' : 'hidden',
                                  display: isExpanded ? 'block' : '-webkit-box',
                                  WebkitLineClamp: isExpanded ? 'none' : 4,
                                  WebkitBoxOrient: 'vertical',
                                  textOverflow: 'ellipsis',
                                  flexGrow: 1,
                                  m: 0,
                                  mb: shouldTruncate ? 1 : 0,
                                  p: 0,
                                  lineHeight: 1.5,
                                }}
                              >
                                {isExpanded || !shouldTruncate ? description : truncateText(description, 120)}
                              </Typography>
                              {shouldTruncate && (
                                <Button
                                  size="small"
                                  onClick={() => toggleCardExpand(resource._id)}
                                  endIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                  sx={{
                                    textTransform: 'none',
                                    p: 0,
                                    m: 0,
                                    mt: 0.5,
                                    minWidth: 'auto',
                                    alignSelf: 'flex-start',
                                    fontSize: '0.75rem',
                                  }}
                                >
                                  {isExpanded ? 'Ver menos' : 'Ver más'}
                                </Button>
                              )}
                            </Box>

                            <Box sx={{ mb: 1.5, m: 0 }}>
                              <Chip
                                icon={resource.active ? <CheckCircleIcon /> : <CancelIcon />}
                                label={resource.active ? 'Activo' : 'Inactivo'}
                                color={resource.active ? 'success' : 'error'}
                                size="small"
                                sx={{
                                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                  m: 0,
                                }}
                              />
                            </Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                fontSize: { xs: '0.65rem', sm: '0.7rem' },
                                wordBreak: 'break-word',
                                m: 0,
                                p: 0,
                                lineHeight: 1.4,
                              }}
                            >
                              Creado: {new Date(resource.createdAt).toLocaleString()}
                            </Typography>
                          </CardContent>

                          <CardActions
                            sx={{
                              p: { xs: 1.5, sm: 1.5, md: 1.5 },
                              pt: { xs: 1, sm: 1, md: 1 },
                              pb: { xs: 1.5, sm: 1.5, md: 1.5 },
                              gap: { xs: 0.75, sm: 0.75, md: 0.75 },
                              m: 0,
                              mt: 'auto',
                              borderTop: '1px solid',
                              borderColor: 'divider',
                              display: 'flex',
                              justifyContent: { xs: 'stretch', sm: 'center', md: 'flex-end' },
                              flexWrap: { xs: 'wrap', sm: 'nowrap', md: 'nowrap' },
                              width: '100%',
                              bgcolor: { xs: 'transparent', md: 'grey.50' },
                              transition: 'background-color 0.2s ease-in-out',
                              overflow: 'visible',
                            }}
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<VisibilityIcon />}
                              onClick={() => openViewModal(resource)}
                              sx={{
                                flex: { xs: '1 1 100%', sm: '0 0 auto', md: '0 0 auto' },
                                minWidth: { xs: '100%', sm: 'fit-content', md: 'fit-content' },
                                width: { xs: '100%', sm: 'auto', md: 'auto' },
                                px: { xs: 2, sm: 1.5, md: 1.75 },
                                py: { xs: 0.875, sm: 0.5, md: 0.5 },
                                fontSize: { xs: '0.875rem', md: '0.8125rem' },
                                fontWeight: { xs: 400, md: 400 },
                                textTransform: 'none',
                                borderRadius: { xs: 1, md: 1.5 },
                                transition: 'all 0.2s ease-in-out',
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                                '&:hover': {
                                  transform: 'translateY(-1px)',
                                  boxShadow: 1,
                                },
                              }}
                            >
                              Ver
                            </Button>
                            {hasPermission('resources.update') && (
                              <Button
                                size="small"
                                variant="outlined"
                                color="primary"
                                startIcon={<EditIcon />}
                                onClick={() => openEditModal(resource)}
                                sx={{
                                  flex: { xs: '1 1 100%', sm: '0 0 auto', md: '0 0 auto' },
                                  minWidth: { xs: '100%', sm: 'fit-content', md: 'fit-content' },
                                  width: { xs: '100%', sm: 'auto', md: 'auto' },
                                  px: { xs: 2, sm: 1.5, md: 1.75 },
                                  py: { xs: 0.875, sm: 0.5, md: 0.5 },
                                  fontSize: { xs: '0.875rem', md: '0.8125rem' },
                                  fontWeight: { xs: 400, md: 400 },
                                  textTransform: 'none',
                                  borderRadius: { xs: 1, md: 1.5 },
                                  transition: 'all 0.2s ease-in-out',
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                  '&:hover': {
                                    transform: 'translateY(-1px)',
                                    boxShadow: 1,
                                  },
                                }}
                              >
                                Editar
                              </Button>
                            )}
                            {hasPermission('resources.delete') && (
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                startIcon={<DeleteIcon />}
                                onClick={() => openDeleteModal(resource)}
                                sx={{
                                  flex: { xs: '1 1 100%', sm: '0 0 auto', md: '0 0 auto' },
                                  minWidth: { xs: '100%', sm: 'fit-content', md: 'fit-content' },
                                  width: { xs: '100%', sm: 'auto', md: 'auto' },
                                  px: { xs: 2, sm: 1.5, md: 1.75 },
                                  py: { xs: 0.875, sm: 0.5, md: 0.5 },
                                  fontSize: { xs: '0.875rem', md: '0.8125rem' },
                                  fontWeight: { xs: 400, md: 400 },
                                  textTransform: 'none',
                                  borderRadius: { xs: 1, md: 1.5 },
                                  transition: 'all 0.2s ease-in-out',
                                  whiteSpace: 'nowrap',
                                  flexShrink: 0,
                                  '&:hover': {
                                    transform: 'translateY(-1px)',
                                    boxShadow: 1,
                                  },
                                }}
                              >
                                Eliminar
                              </Button>
                            )}
                          </CardActions>
                        </Card>
                      </Box>
                    )
                  })
                )}
              </Box>
            )}
            {!loading && resources.length > 0 && filteredResources.length > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'stretch', sm: 'center' },
                  gap: 2,
                  mt: 4,
                  pt: 3,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Mostrando {paginatedResources.length} de {searchFilter ? filteredCount : count} recursos
                    {searchFilter && ` (filtrados de ${count} total)`}
                  </Typography>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Por página</InputLabel>
                    <Select value={pageSize} label="Por página" onChange={handlePageSizeChange}>
                      <MenuItem value={6}>6</MenuItem>
                      <MenuItem value={12}>12</MenuItem>
                      <MenuItem value={24}>24</MenuItem>
                      <MenuItem value={48}>48</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                  showFirstButton
                  showLastButton
                  sx={{
                    '& .MuiPagination-ul': {
                      justifyContent: 'center',
                    },
                  }}
                />
              </Box>
            )}
          </Paper>

          {/* Modal de Visualización */}
          <Dialog
            open={viewModalOpen}
            onClose={() => {
              closeAllModals()
            }}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h2" component="span">
                Detalles del Recurso
              </Typography>
              <IconButton onClick={closeAllModals}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <Divider />
            <DialogContent>
              {selectedResource && (
                <Stack spacing={3} sx={{ mt: 1 }}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Nombre
                    </Typography>
                    <Typography variant="h6">{selectedResource.name}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Descripción
                    </Typography>
                    <Typography variant="body1">{selectedResource.description || 'Sin descripción'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Estado
                    </Typography>
                    <Chip
                      icon={selectedResource.active ? <CheckCircleIcon /> : <CancelIcon />}
                      label={selectedResource.active ? 'Activo' : 'Inactivo'}
                      color={selectedResource.active ? 'success' : 'error'}
                    />
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Fecha de Creación
                    </Typography>
                    <Typography variant="body2">{new Date(selectedResource.createdAt).toLocaleString()}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Última Actualización
                    </Typography>
                    <Typography variant="body2">{new Date(selectedResource.updatedAt).toLocaleString()}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      ID
                    </Typography>
                    <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                      {selectedResource._id}
                    </Typography>
                  </Box>
                </Stack>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button size="small" onClick={closeAllModals}>
                Cerrar
              </Button>
              {selectedResource && hasPermission('resources.update') && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => {
                    closeAllModals()
                    openEditModal(selectedResource)
                  }}
                >
                  Editar
                </Button>
              )}
            </DialogActions>
          </Dialog>

          {/* Modal de Edición */}
          <Dialog
            open={editModalOpen}
            onClose={() => {
              closeAllModals()
              setFormData({ name: '', description: '', active: true })
            }}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h2" component="span">
                Editar Recurso
              </Typography>
              <IconButton
                onClick={() => {
                  closeAllModals()
                  setFormData({ name: '', description: '', active: true })
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <Divider />
            <Box component="form" onSubmit={handleEditSubmit} autoComplete="off">
              <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                  <TextField
                    label="Nombre"
                    placeholder="Nombre del recurso"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    fullWidth
                    variant="outlined"
                    autoComplete="off"
                  />
                  <TextField
                    label="Descripción"
                    placeholder="Descripción del recurso"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    fullWidth
                    variant="outlined"
                    multiline
                    rows={4}
                    autoComplete="off"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.active}
                        onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      />
                    }
                    label="Activo"
                  />
                </Stack>
              </DialogContent>
              <DialogActions sx={{ p: 2 }}>
                <Button
                  size="small"
                  onClick={() => {
                    closeAllModals()
                    setFormData({ name: '', description: '', active: true })
                  }}
                >
                  Cancelar
                </Button>
                <Button size="small" type="submit" variant="contained" startIcon={<EditIcon />}>
                  Actualizar
                </Button>
              </DialogActions>
            </Box>
          </Dialog>

          {/* Modal de Confirmación de Eliminación */}
          <Dialog
            open={deleteModalOpen}
            onClose={closeAllModals}
            maxWidth="xs"
            fullWidth
          >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h2" component="span">
                Confirmar Eliminación
              </Typography>
              <IconButton onClick={closeAllModals}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <Divider />
            <DialogContent>
              <Typography variant="body1" paragraph>
                ¿Estás seguro de que deseas eliminar el recurso?
              </Typography>
              {selectedResource && (
                <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 2, mt: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Recurso a eliminar:
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {selectedResource.name}
                  </Typography>
                </Box>
              )}
              <Alert severity="warning" sx={{ mt: 2 }}>
                Esta acción no se puede revertir.
              </Alert>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button size="small" onClick={closeAllModals}>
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
  )
}

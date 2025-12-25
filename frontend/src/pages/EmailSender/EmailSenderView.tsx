import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Divider,
} from '@mui/material';
import {
  Send as SendIcon,
} from '@mui/icons-material';
import AppMenu from '../../components/layout/AppMenu';
import AppBar from '../../components/layout/AppBar';
import { SendEmailData } from '../../services/emailService';

interface EmailSenderViewProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  loading: boolean;
  error: string | null;
  formData: SendEmailData;
  setFormData: (data: SendEmailData) => void;
  sendEmail: (e: React.FormEvent) => Promise<void>;
  setError: (error: string | null) => void;
}

export default function EmailSenderView(props: EmailSenderViewProps) {
  const {
    menuOpen,
    setMenuOpen,
    loading,
    error,
    formData,
    setFormData,
    sendEmail,
    setError,
  } = props;

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar onMenuClick={() => setMenuOpen(!menuOpen)} title="Enviar Email" />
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
        <Container maxWidth="md" sx={{ py: 2 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              Enviar Email
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Utiliza esta herramienta para enviar emails a través de la cuenta genérica configurada.
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Paper sx={{ p: 3 }}>
            <form onSubmit={sendEmail}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Destinatario"
                    type="email"
                    value={formData.to}
                    onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                    required
                    disabled={loading}
                    helperText="Email del destinatario"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Asunto"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                    disabled={loading}
                    helperText="Asunto del email"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                    Contenido del Email
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Escribe el contenido del email. Puedes usar texto plano o HTML.
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Mensaje (Texto plano) *"
                    multiline
                    rows={8}
                    value={formData.text}
                    onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                    required
                    disabled={loading}
                    placeholder="Escribe aquí el contenido del email en texto plano..."
                    helperText="Este campo es obligatorio. Contenido del email en texto plano."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: 'primary.main',
                        },
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, mt: 1 }}>
                    O si prefieres, puedes usar HTML (opcional):
                  </Typography>
                  <TextField
                    fullWidth
                    label="Mensaje HTML (Opcional)"
                    multiline
                    rows={8}
                    value={formData.html || ''}
                    onChange={(e) => setFormData({ ...formData, html: e.target.value })}
                    disabled={loading}
                    placeholder="Escribe aquí el contenido del email en HTML, por ejemplo: <h1>Título</h1><p>Párrafo de texto...</p>"
                    helperText="Si proporcionas contenido HTML, se usará en lugar del texto plano. Deja vacío para usar solo el texto plano."
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
                      disabled={loading}
                      size="large"
                    >
                      {loading ? 'Enviando...' : 'Enviar Email'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Paper>

          <Box sx={{ mt: 3 }}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Nota:</strong> El email se enviará desde la cuenta genérica configurada en el servidor.
                Asegúrate de que las credenciales SMTP estén configuradas correctamente en las variables de entorno.
              </Typography>
            </Alert>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

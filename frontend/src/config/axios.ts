import axios from 'axios';

/**
 * Configuración base de axios con interceptores para autenticación JWT
 * 
 * Interceptores:
 * - Request: Agrega el token JWT a las peticiones
 * - Response: Maneja errores 401 y renueva tokens automáticamente
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Crear instancia de axios
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Interceptor de request: agrega el token JWT a las peticiones
apiClient.interceptors.request.use(
  (config) => {
    // Buscar token en localStorage primero (si rememberMe está activo)
    // o en sessionStorage (si rememberMe está desactivado)
    const rememberMe = localStorage.getItem('rememberMe') === 'true';
    const storage = rememberMe ? localStorage : sessionStorage;
    const token = storage.getItem('accessToken') || localStorage.getItem('accessToken');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de response: maneja errores 401 y renueva tokens
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 y no hemos intentado refrescar el token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Determinar qué storage usar según rememberMe
      const rememberMe = localStorage.getItem('rememberMe') === 'true';
      const storage = rememberMe ? localStorage : sessionStorage;

      try {
        // Buscar refreshToken en el storage correspondiente
        const refreshToken = storage.getItem('refreshToken') || localStorage.getItem('refreshToken');
        
        if (!refreshToken) {
          // No hay refresh token, limpiar todo y redirigir al login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          localStorage.removeItem('rememberMe');
          sessionStorage.removeItem('accessToken');
          sessionStorage.removeItem('refreshToken');
          sessionStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(error);
        }

        // Intentar renovar el token (usar axios directamente para evitar loop infinito)
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;

        // Guardar los nuevos tokens en el storage correspondiente
        storage.setItem('accessToken', accessToken);
        storage.setItem('refreshToken', newRefreshToken);
        // También en localStorage para que axios los pueda usar
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        // Reintentar la petición original con el nuevo token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Error al renovar el token, limpiar todo y redirigir al login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        localStorage.removeItem('rememberMe');
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('refreshToken');
        sessionStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Manejar error 403 (Forbidden) - Usuario no tiene permisos
    if (error.response?.status === 403) {
      const errorMessage = error.response?.data?.message || 'No tienes permiso para realizar esta acción';
      // Mantener el error para que el componente pueda manejarlo
      error.message = errorMessage;
      return Promise.reject(error);
    }

    // Para otros errores, extraer el mensaje del backend si está disponible
    if (error.response?.data?.message) {
      error.message = error.response.data.message;
    }

    return Promise.reject(error);
  }
);

export default apiClient;

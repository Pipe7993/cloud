import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

// ==================== CONFIGURACIÓN BASE ====================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// ==================== INTERCEPTORES ====================

// Request interceptor: añade el token JWT a cada petición
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: maneja errores globales
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // El servidor respondió con un código de error
      const { status, data } = error.response;

      if (status === 401) {
        // Token inválido o expirado
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }

      if (status === 403) {
        console.error('Acceso denegado');
      }

      if (status === 500) {
        console.error('Error del servidor');
      }

      return Promise.reject({
        detail: data.detail || 'Error en la petición',
        status,
      });
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      return Promise.reject({
        detail: 'No se pudo conectar con el servidor',
        status: 0,
      });
    } else {
      // Error al configurar la petición
      return Promise.reject({
        detail: error.message || 'Error desconocido',
        status: 0,
      });
    }
  }
);

// ==================== HELPERS ====================

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('token', token);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

export const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

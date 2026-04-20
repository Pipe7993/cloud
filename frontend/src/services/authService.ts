import { apiClient, setAuthToken } from './api';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  Usuario,
} from '@types/index';

// ==================== AUTENTICACIÓN ====================

export const authService = {
  /**
   * Inicia sesión con usuario y contraseña
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Backend expects JSON with `usuario` and `password`
    const payload = { usuario: credentials.usuario, password: credentials.password };
    const response = await apiClient.post<AuthResponse>('/auth/login', payload);

    // Guardar token
    if (response.data.access_token) {
      setAuthToken(response.data.access_token);
      // Backend does not return user in login response; fetch profile
      try {
        const profileResp = await apiClient.get('/auth/me');
        localStorage.setItem('user', JSON.stringify(profileResp.data));
        return { ...response.data, usuario: profileResp.data } as any;
      } catch {
        // If profile fetch fails, still return token
        return response.data;
      }
    }

    return response.data;
  },

  /**
   * Registra un nuevo usuario
   */
  async register(data: RegisterData): Promise<Usuario> {
    const response = await apiClient.post<Usuario>('/auth/register', data);
    return response.data;
  },

  /**
   * Cierra sesión del usuario actual
   */
  logout(): void {
    setAuthToken(null);
    localStorage.removeItem('user');
  },

  /**
   * Obtiene el usuario actual desde localStorage
   */
  getCurrentUser(): Usuario | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;

    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  /**
   * Verifica si hay una sesión activa
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  },

  /**
   * Obtiene el perfil del usuario autenticado
   */
  async getProfile(): Promise<Usuario> {
    const response = await apiClient.get<Usuario>('/auth/me');
    return response.data;
  },
};

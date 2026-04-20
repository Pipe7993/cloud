/**
 * Variables de entorno de la aplicación
 * Crear archivo .env en la raíz del proyecto con:
 * VITE_API_BASE_URL=http://localhost:8000
 */

export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  IS_DEVELOPMENT: import.meta.env.DEV,
  IS_PRODUCTION: import.meta.env.PROD,
} as const;

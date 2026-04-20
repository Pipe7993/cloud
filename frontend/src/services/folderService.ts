import { apiClient } from './api';
import { fileService } from './index';
import type { Carpeta, CarpetaResponse } from '../types';

// ==================== GESTIÓN DE CARPETAS ====================

export const folderService = {
  /**
   * Lista todas las carpetas del usuario
   */
  async getFolders(carpetaPadreId?: number | null): Promise<Carpeta[]> {
    const params = carpetaPadreId ? { id_carpeta_padre: carpetaPadreId } : {};
    const response = await apiClient.get<Carpeta[]>('/folders', { params });
    return response.data;
  },

  /**
   * Obtiene información de una carpeta específica
   */
  async getFolderById(id: number): Promise<Carpeta> {
    const response = await apiClient.get<Carpeta>(`/folders/${id}`);
    return response.data;
  },

  /**
   * Crea una nueva carpeta
   */
  async createFolder(
    nombre: string,
    carpetaPadreId?: number | null,
    destacado: boolean = false
  ): Promise<CarpetaResponse> {
    const response = await apiClient.post<CarpetaResponse>('/folders', {
      nombre,
      id_carpeta_padre: carpetaPadreId,
      destacado,
    });
    return response.data;
  },

  /**
   * Elimina una carpeta
   */
  async deleteFolder(id: number): Promise<void> {
    await apiClient.delete(`/folders/${id}`);
  },

  /**
   * Renombra una carpeta
   */
  async renameFolder(id: number, nuevoNombre: string): Promise<Carpeta> {
    const response = await apiClient.put<Carpeta>(`/folders/${id}`, {
      nombre: nuevoNombre,
    });
    return response.data;
  },

  /**
   * Mueve una carpeta a otra carpeta padre
   */
  async moveFolder(id: number, carpetaPadreId: number | null): Promise<Carpeta> {
    const response = await apiClient.put<Carpeta>(`/folders/${id}/move`, {
      id_carpeta: carpetaPadreId,
    });
    return response.data;
  },

  /**
   * Actualiza campos de una carpeta (nombre, parent, destacado)
   */
  async updateFolder(id: number, data: Record<string, any>): Promise<Carpeta> {
    const response = await apiClient.patch<Carpeta>(`/folders/${id}`, data);
    return response.data;
  },

  /**
   * Obtiene la ruta completa (breadcrumb) de una carpeta
   */
  async getFolderPath(id: number): Promise<Carpeta[]> {
    const response = await apiClient.get<Carpeta[]>(`/folders/${id}/path`);
    return response.data;
  },

  /**
   * Obtiene el contenido completo de una carpeta (subcarpetas y archivos)
   */
  async getFolderContents(id: number | null): Promise<{
    carpetas: Carpeta[];
    archivos: any[];
  }> {
    const [carpetas, archivos] = await Promise.all([
      this.getFolders(id),
      // Use fileService to get files (it calls /files)
      fileService.getFiles(id),
    ]);

    return { carpetas, archivos };
  },
};

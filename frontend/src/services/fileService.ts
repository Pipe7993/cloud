import { apiClient } from './api';
import type { Archivo, FileUploadResponse } from '@types/index';

// ==================== GESTIÓN DE ARCHIVOS ====================

export const fileService = {
  /**
   * Lista todos los archivos del usuario
   */
  async getFiles(carpetaId?: number | null): Promise<Archivo[]> {
    const params = carpetaId ? { id_carpeta: carpetaId } : {};
    const response = await apiClient.get<Archivo[]>('/files', { params });
    return response.data;
  },

  /**
   * Obtiene información de un archivo específico
   */
  async getFileById(id: number): Promise<Archivo> {
    const response = await apiClient.get<Archivo>(`/files/${id}`);
    return response.data;
  },

  /**
   * Sube un archivo al servidor
   */
  async uploadFile(
    file: File,
    carpetaId?: number | null,
    onProgress?: (percentage: number) => void
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    // backend expects the UploadFile field named 'upload'
    formData.append('upload', file);
    if (carpetaId) {
      formData.append('id_carpeta', carpetaId.toString());
    }

    const response = await apiClient.post<FileUploadResponse>(
      '/files/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && onProgress) {
            const percentage = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentage);
          }
        },
      }
    );

    return response.data;
  },

  /**
   * Descarga un archivo
   */
  async downloadFile(id: number, nombre: string): Promise<void> {
    const response = await apiClient.get(`/files/download/${id}`, {
      responseType: 'blob',
    });

    // Crear un enlace temporal y hacer clic en él
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', nombre);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  /**
   * Obtiene el blob del archivo (sin forzar descarga) — útil para vistas previas
   */
  async getFileBlob(id: number): Promise<Blob> {
    const response = await apiClient.get(`/files/download/${id}`, {
      responseType: 'blob',
    });

    return response.data as Blob;
  },

  /**
   * Elimina un archivo
   */
  async deleteFile(id: number): Promise<void> {
    await apiClient.delete(`/files/${id}`);
  },

  /**
   * Renombra un archivo
   */
  async renameFile(id: number, nuevoNombre: string): Promise<Archivo> {
    const response = await apiClient.put<Archivo>(`/files/${id}`, {
      nombre: nuevoNombre,
    });
    return response.data;
  },

  /**
   * Mueve un archivo a otra carpeta
   */
  async moveFile(id: number, carpetaDestinoId: number | null): Promise<Archivo> {
    const response = await apiClient.put<Archivo>(`/files/${id}/move`, {
      id_carpeta: carpetaDestinoId,
    });
    return response.data;
  },
};

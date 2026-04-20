import { useState, useCallback } from 'react';
import { fileService } from '@services/index';
import type { UploadProgress, UseFileUploadReturn } from '@types/index';

/**
 * Hook personalizado para manejar la subida de archivos con progreso
 */
export const useFileUpload = (): UseFileUploadReturn => {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = useCallback(async (file: File, carpetaId?: number | null) => {
    setIsUploading(true);
    setError(null);
    setUploadProgress({ loaded: 0, total: file.size, percentage: 0 });

    try {
      await fileService.uploadFile(file, carpetaId, (percentage) => {
        setUploadProgress({
          loaded: (file.size * percentage) / 100,
          total: file.size,
          percentage,
        });
      });

      // Reset al completar
      setUploadProgress(null);
    } catch (err: any) {
      setError(err.detail || 'Error al subir el archivo');
      setUploadProgress(null);
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  return {
    uploadFile,
    uploadProgress,
    isUploading,
    error,
  };
};

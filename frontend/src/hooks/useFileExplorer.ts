import { useState, useEffect, useCallback } from 'react';
import { fileService, folderService } from '@services/index';
import type {
  FileSystemItem,
  BreadcrumbItem,
  Carpeta,
  FileType,
  UseFileExplorerReturn,
} from '@types/index';

/**
 * Hook personalizado para manejar la navegación y gestión del explorador de archivos
 */
export const useFileExplorer = (): UseFileExplorerReturn => {
  const [items, setItems] = useState<FileSystemItem[]>([]);
  const [currentFolder, setCurrentFolder] = useState<Carpeta | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: null, nombre: 'Inicio' },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==================== HELPERS ====================

  const getFileType = (mimeType: string): FileType => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'music';
    if (
      mimeType.includes('pdf') ||
      mimeType.includes('document') ||
      mimeType.includes('text')
    )
      return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar')) return 'archive';
    return 'other';
  };

  // ==================== CARGAR CONTENIDO ====================

  const loadFolderContents = useCallback(async (folderId: number | null) => {
    setIsLoading(true);
    setError(null);

    try {
      const { carpetas, archivos } = await folderService.getFolderContents(folderId);

      // Transformar carpetas a FileSystemItem
      const folderItems: FileSystemItem[] = carpetas.map((carpeta) => ({
        id: carpeta.id,
        nombre: carpeta.nombre,
        tipo: 'folder' as const,
        fecha: carpeta.fecha_creacion || new Date().toISOString(),
        destacado: Boolean(carpeta.destacado),
        id_carpeta_padre: carpeta.id_carpeta_padre,
      }));

      // Transformar archivos a FileSystemItem
      const fileItems: FileSystemItem[] = archivos.map((archivo) => ({
        id: archivo.id,
        nombre: archivo.nombre,
        tipo: 'file' as const,
        fileType: getFileType(archivo.tipo),
        size: archivo.tamaño,
        fecha: archivo.fecha_subida,
      }));

      setItems([...folderItems, ...fileItems]);

      // Cargar información de la carpeta actual
      if (folderId) {
        const folder = await folderService.getFolderById(folderId);
        setCurrentFolder(folder);

        // Cargar breadcrumbs
        const path = await folderService.getFolderPath(folderId);
        const breadcrumbPath: BreadcrumbItem[] = [
          { id: null, nombre: 'Inicio' },
          ...path.map((f) => ({ id: f.id, nombre: f.nombre })),
        ];
        setBreadcrumbs(breadcrumbPath);
      } else {
        setCurrentFolder(null);
        setBreadcrumbs([{ id: null, nombre: 'Inicio' }]);
      }
    } catch (err: any) {
      setError(err.detail || 'Error al cargar los archivos');
      console.error('Error loading folder contents:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==================== NAVEGACIÓN ====================

  const navigateToFolder = useCallback(
    (folderId: number | null) => {
      loadFolderContents(folderId);
    },
    [loadFolderContents]
  );

  // ==================== ACCIONES ====================

  const refreshItems = useCallback(async () => {
    await loadFolderContents(currentFolder?.id || null);
  }, [currentFolder, loadFolderContents]);

  const deleteItem = useCallback(
    async (id: number, tipo: 'file' | 'folder') => {
      try {
        if (tipo === 'file') {
          await fileService.deleteFile(id);
        } else {
          await folderService.deleteFolder(id);
        }
        await refreshItems();
      } catch (err: any) {
        setError(err.detail || `Error al eliminar ${tipo === 'file' ? 'archivo' : 'carpeta'}`);
        throw err;
      }
    },
    [refreshItems]
  );

  const createFolder = useCallback(
    async (nombre: string, destacado: boolean = false) => {
      try {
        await folderService.createFolder(nombre, currentFolder?.id || null, destacado);
        await refreshItems();
      } catch (err: any) {
        setError(err.detail || 'Error al crear carpeta');
        throw err;
      }
    },
    [currentFolder, refreshItems]
  );

    const moveItem = useCallback(
      async (id: number, tipo: 'file' | 'folder', carpetaDestinoId: number | null) => {
        try {
          if (tipo === 'file') {
            await fileService.moveFile(id, carpetaDestinoId);
          } else {
            await folderService.moveFolder(id, carpetaDestinoId);
          }
          await refreshItems();
        } catch (err: any) {
          setError(err.detail || 'Error al mover elemento');
          throw err;
        }
      },
      [refreshItems]
    );

  const updateFolderDestacado = useCallback(
    async (id: number, destacado: boolean) => {
      try {
        await folderService.updateFolder(id, { destacado });
        await refreshItems();
      } catch (err: any) {
        setError(err.detail || 'Error al actualizar carpeta');
        throw err;
      }
    },
    [refreshItems]
  );

  // ==================== EFECTOS ====================

  // Cargar contenido inicial
  useEffect(() => {
    loadFolderContents(null);
  }, []);

  return {
    items,
    currentFolder,
    breadcrumbs,
    isLoading,
    error,
    navigateToFolder,
    refreshItems,
    deleteItem,
    updateFolderDestacado,
    moveItem,
    createFolder,
  };
};

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Grid, List, FolderPlus, Upload, Search, Loader } from 'lucide-react';
import { useFileExplorer } from '@hooks/index';
import { fileService } from '@services/index';
import { useAuth } from '@context/AuthContext';
import { Breadcrumb } from './Breadcrumb';
import { FileItem } from './FileItem';
import PreviewModal from './PreviewModal';
import { FileUploadZone } from './FileUploadZone';
import type { ViewMode } from '../../../types/index';
import { toast } from 'sonner';

export const FileExplorer: React.FC<{ filterView?: string }> = ({ filterView }) => {
  const {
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
  } = useFileExplorer();

  const { refreshProfile } = useAuth();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderDestacado, setNewFolderDestacado] = useState(false);
  const [showUploadZone, setShowUploadZone] = useState(false);
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const filteredItems = items
    .filter((item) => item.nombre.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter((item) => {
      if (filterView === 'starred') return Boolean(item.starred || item.destacado);
      return true;
    });

  const handleItemSelect = (id: number) => {
    setSelectedItems((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleItemOpen = (item: typeof items[0]) => {
    if (item.tipo === 'folder') {
      navigateToFolder(item.id);
      setSelectedItems([]);
      return;
    }

    (async () => {
      try {
        setPreviewItem(item);
        const blob = await fileService.getFileBlob(item.id);
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
      } catch (err: any) {
        console.error('Error loading preview', err);
        toast.error('No se pudo cargar la vista previa');
        setPreviewItem(null);
      }
    })();
  };

  const handleDownload = async (id: number, nombre: string) => {
    try {
      await fileService.downloadFile(id, nombre);
      toast.success('Descarga iniciada');
    } catch (err: any) {
      console.error('Error downloading file', err);
      toast.error(err?.detail || err?.message || 'Error al descargar el archivo');
    }
  };

  const handleDelete = async (id: number, tipo: 'file' | 'folder') => {
    if (confirm(`¿Estás seguro de eliminar este ${tipo === 'file' ? 'archivo' : 'carpeta'}?`)) {
      try {
        await deleteItem(id, tipo);
        setSelectedItems([]);
        if (refreshProfile && tipo === 'file') await refreshProfile();
        toast.success('Eliminado correctamente');
      } catch (err: any) {
        console.error('Error deleting item', err);
        toast.error(err?.detail || err?.message || 'Error al eliminar');
      }
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      toast.error('Ingresa un nombre para la carpeta');
      return;
    }

    try {
      await createFolder(newFolderName, newFolderDestacado);
      setNewFolderName('');
      setNewFolderDestacado(false);
      setShowNewFolderDialog(false);
      toast.success('Carpeta creada');
    } catch (err: any) {
      console.error('Error creating folder', err);
      toast.error(err?.detail || err?.message || 'Error al crear carpeta');
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-border bg-card px-6 py-4 space-y-4">
        <Breadcrumb items={breadcrumbs} onNavigate={navigateToFolder} />

        <div className="flex items-center gap-3">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar archivos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow"
              style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
            />
          </div>

          <button
            onClick={() => setShowNewFolderDialog(true)}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
          >
            <FolderPlus className="size-5" />
            <span className="max-md:hidden">Nueva carpeta</span>
          </button>

          <button
            onClick={() => setShowUploadZone(!showUploadZone)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
          >
            <Upload className="size-5" />
            <span className="max-md:hidden">Subir archivos</span>
          </button>

          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${viewMode === 'grid' ? 'bg-card shadow-sm' : 'hover:bg-card/50'}`}
            >
              <Grid className="size-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${viewMode === 'list' ? 'bg-card shadow-sm' : 'hover:bg-card/50'}`}
            >
              <List className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {showUploadZone && (
            <FileUploadZone
              currentFolderId={currentFolder?.id || null}
              onUploadComplete={async () => {
                await refreshItems();
                if (refreshProfile) await refreshProfile();
                setShowUploadZone(false);
              }}
            />
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader className="size-8 text-primary animate-spin" />
            </div>
          )}

          {!isLoading && filteredItems.length > 0 && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={async (e) => {
                e.preventDefault();
                try {
                  const payload = e.dataTransfer.getData('application/x-item');
                  if (!payload) return;
                  const parsed = JSON.parse(payload);
                  const id = parsed.id as number;
                  const tipo = parsed.tipo as 'file' | 'folder';
                  // drop on empty area -> move into currentFolder (or root)
                  await moveItem?.(id, tipo, currentFolder?.id || null);
                  toast.success('Elemento movido');
                } catch (err: any) {
                  console.error('Drop move error', err);
                  toast.error('No se pudo mover el elemento');
                }
              }}
              className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'space-y-2'}
            >
              {filteredItems.map((item) => (
                <FileItem
                  key={item.id}
                  item={item}
                  viewMode={viewMode}
                  isSelected={selectedItems.includes(item.id)}
                  onSelect={() => handleItemSelect(item.id)}
                  onOpen={() => handleItemOpen(item)}
                  onDownload={item.tipo === 'file' ? () => handleDownload(item.id, item.nombre) : undefined}
                  onDelete={() => handleDelete(item.id, item.tipo)}
                  onToggleDestacado={item.tipo === 'folder' && updateFolderDestacado ? (id: number, val: boolean) => updateFolderDestacado(id, val) : undefined}
                  onMove={moveItem}
                />
              ))}
            </div>
          )}

          {!isLoading && filteredItems.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <div className="inline-flex items-center justify-center size-16 bg-muted rounded-full mb-4">
                <Upload className="size-8 text-muted-foreground" />
              </div>
              <h3 className="text-foreground mb-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 500 }}>
                {searchQuery ? 'No se encontraron resultados' : 'Esta carpeta está vacía'}
              </h3>
              <p className="text-muted-foreground" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
                {searchQuery ? 'Intenta con otro término de búsqueda' : 'Sube archivos o crea una nueva carpeta'}
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {showNewFolderDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-card border border-border rounded-xl p-6 max-w-md w-full">
            <h3 className="text-foreground mb-4" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.2rem', fontWeight: 500 }}>
              Nueva carpeta
            </h3>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nombre de la carpeta"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/30 transition-shadow mb-4"
              style={{ fontFamily: 'var(--font-sans)' }}
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
            />

            <div className="flex items-center gap-2 mb-4">
              <input id="destacado" type="checkbox" checked={newFolderDestacado} onChange={(e) => setNewFolderDestacado(e.target.checked)} />
              <label htmlFor="destacado" className="text-sm text-foreground">Destacada</label>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setShowNewFolderDialog(false); setNewFolderName(''); setNewFolderDestacado(false); }} className="flex-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-opacity" style={{ fontFamily: 'var(--font-sans)' }}>
                Cancelar
              </button>
              <button onClick={handleCreateFolder} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity" style={{ fontFamily: 'var(--font-sans)' }}>
                Crear
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {previewItem && (
        <div>
          <React.Suspense fallback={<div className="fixed inset-0 z-50 flex items-center justify-center"><div className="text-muted-foreground">Cargando...</div></div>}>
            {/* @ts-ignore */}
            <PreviewModal
              item={previewItem}
              blobUrl={previewUrl}
              onClose={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewItem(null);
                setPreviewUrl(null);
              }}
            />
          </React.Suspense>
        </div>
      )}
    </div>
  );
};

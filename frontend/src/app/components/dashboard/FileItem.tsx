import React from 'react';
import { motion } from 'motion/react';
import {
  Folder,
  File,
  Image,
  FileText,
  Music,
  Video,
  Star,
  Archive,
  MoreVertical,
  Download,
  Trash2,
  Edit2,
} from 'lucide-react';
import type { FileSystemItem, ViewMode } from '../../../types/index';
import { fileService } from '@services/index';

interface FileItemProps {
  item: FileSystemItem;
  viewMode: ViewMode;
  isSelected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onDownload?: () => void;
  onDelete: () => void;
  onRename?: () => void;
  onToggleDestacado?: (id: number, value: boolean) => void;
  onMove?: (id: number, tipo: 'file' | 'folder', carpetaDestinoId: number | null) => void;
}

export const FileItem: React.FC<FileItemProps> = ({
  item,
  viewMode,
  isSelected,
  onSelect,
  onOpen,
  onDownload,
  onDelete,
  onRename,
  onToggleDestacado,
  onMove,
}) => {
  const [showMenu, setShowMenu] = React.useState(false);

  // Drag handlers
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/x-item', JSON.stringify({ id: item.id, tipo: item.tipo }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    // noop for now
  };

  // Drop handlers when this item is a folder (accept drops)
  const handleDragOver = (e: React.DragEvent) => {
    if (item.tipo === 'folder') e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    if (item.tipo !== 'folder') return;
    e.preventDefault();
    try {
      const payload = e.dataTransfer.getData('application/x-item');
      if (!payload) return;
      const parsed = JSON.parse(payload);
      const id = parsed.id as number;
      const tipo = parsed.tipo as 'file' | 'folder';
      // call move handler
      if (onMove) await onMove(id, tipo, item.id);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Error handling drop', err);
    }
  };

  const getIcon = () => {
    if (item.tipo === 'folder') return Folder;

    switch (item.fileType) {
      case 'image':
        return Image;
      case 'document':
        return FileText;
      case 'music':
        return Music;
      case 'video':
        return Video;
      case 'archive':
        return Archive;
      default:
        return File;
    }
  };

  const Icon = getIcon();

  const formatSize = (bytes?: number) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    const mb = kb / 1024;
    if (mb >= 1) return `${mb.toFixed(1)} MB`;
    return `${kb.toFixed(0)} KB`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('es', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  // --- Preview state & helpers ---
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [textPreview, setTextPreview] = React.useState<string | null>(null);

  const getExt = (name = '') => {
    const parts = name.split('.');
    return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
  };

  const isImageExt = (ext: string) => /^(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(ext);
  const isVideoExt = (ext: string) => /^(mp4|mov|avi|webm|m4v)$/.test(ext);
  const isTextExt = (ext: string) => /^(txt|md|markdown)$/.test(ext);

  React.useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    const ext = getExt(item.nombre || '');

    // Only preview files (not folders) and for specific extensions
    if (item.tipo === 'file' && (isImageExt(ext) || isVideoExt(ext) || ext === 'pdf' || isTextExt(ext))) {
      (async () => {
        try {
          const blob = await fileService.getFileBlob(item.id);
          if (cancelled) return;

          if (isTextExt(ext)) {
            const txt = await blob.text();
            setTextPreview(txt.slice(0, 2000));
          } else {
            objectUrl = URL.createObjectURL(blob);
            setPreviewUrl(objectUrl);
          }
        } catch (err) {
          // Log preview errors for debugging, but don't surface to user
          // eslint-disable-next-line no-console
          console.debug('Preview load failed for', item.nombre, err);
        }
      })();
    }

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setPreviewUrl(null);
      setTextPreview(null);
    };
  }, [item.id, item.nombre]);

  // Render preview content for files (extracted to reduce nesting)
  const renderPreview = () => {
    if (previewUrl) {
      if (isVideoExt(getExt(item.nombre))) {
        return <video src={previewUrl} className="w-full h-full object-cover rounded-lg" muted />;
      }
      if (getExt(item.nombre) === 'pdf') {
        return (
          <object
            data={previewUrl}
            type="application/pdf"
            className="w-full h-full"
            aria-label={`Vista previa PDF de ${item.nombre}`}
          >
            Vista previa no disponible
          </object>
        );
      }
      return <img src={previewUrl} alt={item.nombre} className="w-full h-full object-cover rounded-lg" />;
    }

    if (textPreview) {
      return (
        <div className="p-1 text-xs text-muted-foreground overflow-hidden text-left" style={{ maxHeight: 40 }}>
          {textPreview}
        </div>
      );
    }

    return <Icon className={`size-5 text-muted-foreground`} strokeWidth={2} />;
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        draggable
        onDragStart={handleDragStart as any}
        onDragEnd={handleDragEnd as any}
        whileHover={{ backgroundColor: 'var(--muted)' }}
        className={`flex items-center gap-4 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
          isSelected ? 'bg-primary/10 border border-primary' : 'border border-transparent'
        }`}
        onDoubleClick={onOpen}
        onClick={onSelect}
      >
        <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${
          item.tipo === 'folder' ? 'bg-primary/10' : 'bg-muted'
        }`}>
          {item.tipo === 'folder' ? (
            <Icon className={`size-5 text-primary`} strokeWidth={2} />
          ) : (
            renderPreview()
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-foreground truncate" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 500 }}>
            {item.nombre}
          </p>
        </div>

        <div className="text-muted-foreground text-right w-24" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
          {item.size ? formatSize(item.size) : '—'}
        </div>

        <div className="text-muted-foreground w-28" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
          {formatDate(item.fecha)}
        </div>

        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <MoreVertical className="size-5 text-muted-foreground" />
          </button>

          {showMenu && (
            <>
              <div
                role="button"
                tabIndex={0}
                aria-label="Cerrar menú"
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' || e.key === 'Enter') setShowMenu(false);
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg py-1 z-20 min-w-[160px]"
              >
                {item.tipo === 'file' && onDownload && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors text-left"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                  >
                    <Download className="size-4" />
                    Descargar
                  </button>
                )}
                {onRename && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRename();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors text-left"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                  >
                    <Edit2 className="size-4" />
                    Renombrar
                  </button>
                )}
                {item.tipo === 'folder' && onToggleDestacado && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleDestacado(item.id, !Boolean(item.destacado));
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors text-left"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                  >
                    <Star className="size-4" />
                    {item.destacado ? 'Quitar destacado' : 'Marcar como destacado'}
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 hover:bg-destructive/10 text-destructive transition-colors text-left"
                  style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                >
                  <Trash2 className="size-4" />
                  Eliminar
                </button>
              </motion.div>
            </>
          )}
        </div>
      </motion.div>
    );
  }

  // Vista Grid
  return (
    <motion.div
    draggable
    onDragStart={handleDragStart as any}
    onDragEnd={handleDragEnd as any}
    onDragOver={handleDragOver as any}
    onDrop={handleDrop as any}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onDoubleClick={onOpen}
      onClick={onSelect}
      className={`group relative bg-card border-2 rounded-lg p-5 cursor-pointer transition-all hover:shadow-lg ${
        isSelected ? 'border-primary shadow-md' : 'border-border hover:border-primary/30'
      }`}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className={`size-12 rounded-lg flex items-center justify-center shrink-0 ${
          item.tipo === 'folder' ? 'bg-primary/10' : 'bg-muted'
        }`}>
          {item.tipo === 'folder' ? (
            <Icon className={`size-6 text-primary`} strokeWidth={2} />
          ) : (
            renderPreview()
          )}
        </div>

        <div className="relative ml-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="opacity-0 group-hover:opacity-100 p-2 hover:bg-muted rounded-lg transition-all"
          >
            <MoreVertical className="size-5 text-muted-foreground hover:text-foreground" />
          </button>

          {showMenu && (
            <>
              <div
                role="button"
                tabIndex={0}
                aria-label="Cerrar menú"
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' || e.key === 'Enter') setShowMenu(false);
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg py-1 z-20 min-w-[160px]"
              >
                {item.tipo === 'file' && onDownload && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDownload();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors text-left"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                  >
                    <Download className="size-4" />
                    Descargar
                  </button>
                )}
                {onRename && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRename();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-muted transition-colors text-left"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                  >
                    <Edit2 className="size-4" />
                    Renombrar
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 hover:bg-destructive/10 text-destructive transition-colors text-left"
                  style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
                >
                  <Trash2 className="size-4" />
                  Eliminar
                </button>
              </motion.div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-foreground line-clamp-2 break-words" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 500 }}>
          {item.nombre}
        </h3>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
            {formatDate(item.fecha)}
          </span>
          {item.size && (
            <>
              <span style={{ fontSize: '0.5rem' }}>●</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                {formatSize(item.size)}
              </span>
            </>
          )}
        </div>
      </div>

      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 left-3 size-6 bg-primary rounded-full flex items-center justify-center"
        >
          <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
            <path d="M1 5.5L5 9.5L13 1.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
      )}
      {item.destacado && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-3 right-3 size-6 bg-yellow-100 rounded-full flex items-center justify-center p-1">
          <Star className="size-4 text-yellow-500" />
        </motion.div>
      )}
    </motion.div>
  );
};

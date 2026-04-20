import React from 'react';
import { motion } from 'motion/react';
import { X, Download } from 'lucide-react';
import type { FileSystemItem } from '../../../types/index';
import { fileService } from '@services/index';

interface PreviewModalProps {
  item: FileSystemItem;
  blobUrl?: string | null;
  onClose: () => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ item, blobUrl, onClose }) => {
  const [url, setUrl] = React.useState<string | null>(blobUrl || null);
  const [text, setText] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const getExt = (name = '') => {
    const parts = name.split('.');
    return parts.length > 1 ? parts.pop()!.toLowerCase() : '';
  };

  const isImage = (ext: string) => /^(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(ext);
  const isVideo = (ext: string) => /^(mp4|mov|avi|webm|m4v)$/.test(ext);
  const isText = (ext: string) => /^(txt|md|markdown)$/.test(ext);

  React.useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const load = async () => {
      if (url) return;
      setLoading(true);
      try {
        const blob = await fileService.getFileBlob(item.id);
        if (cancelled) return;
        const ext = getExt(item.nombre || '');

        if (isText(ext)) {
          const txt = await blob.text();
          setText(txt);
        } else {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      } catch (err) {
        console.error('Preview load error', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [item.id]);

  const ext = getExt(item.nombre || '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-card border border-border rounded-lg shadow-lg max-w-5xl w-full max-h-[90vh] overflow-auto p-4 z-10"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-foreground" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{item.nombre}</h3>
          <div className="flex items-center gap-2">
            <a href={url || '#'} download={item.nombre} onClick={(e) => !url && e.preventDefault()} className="p-2 rounded hover:bg-muted">
              <Download />
            </a>
            <button onClick={onClose} className="p-2 rounded hover:bg-muted">
              <X />
            </button>
          </div>
        </div>

        <div className="w-full flex items-center justify-center">
          {loading && <div className="text-muted-foreground">Cargando vista previa...</div>}

          {!loading && isImage(ext) && url && (
            <img src={url} alt={item.nombre} className="max-h-[70vh] w-full object-contain" />
          )}

          {!loading && isVideo(ext) && url && (
            <video src={url} controls className="max-h-[70vh] w-full object-contain" />
          )}

          {!loading && ext === 'pdf' && url && (
            <iframe src={url} title={item.nombre} className="w-full h-[70vh] border-0">
              <p>Tu navegador no soporta mostrar PDFs. <a href={url}>Descargar PDF</a></p>
            </iframe>
          )}

          {!loading && isText(ext) && text && (
            <pre className="whitespace-pre-wrap text-sm max-h-[70vh] overflow-auto p-3 bg-muted rounded w-full" style={{ fontFamily: 'var(--font-mono)' }}>
              {text}
            </pre>
          )}

          {!loading && !url && !text && (
            <div className="text-muted-foreground">Vista previa no disponible</div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default PreviewModal;

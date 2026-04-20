import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useFileUpload } from '@hooks/index';

interface FileUploadZoneProps {
  currentFolderId: number | null;
  onUploadComplete: () => void;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  currentFolderId,
  onUploadComplete,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<{ file: File; status: 'uploading' | 'success' | 'error'; error?: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, uploadProgress, isUploading } = useFileUpload();

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    await uploadFiles(files);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    await uploadFiles(files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadFiles = async (files: File[]) => {
    for (const file of files) {
      setUploadQueue(prev => [...prev, { file, status: 'uploading' }]);

      try {
        await uploadFile(file, currentFolderId);
        setUploadQueue(prev =>
          prev.map(item =>
            item.file === file ? { ...item, status: 'success' } : item
          )
        );
      } catch (error: any) {
        setUploadQueue(prev =>
          prev.map(item =>
            item.file === file
              ? { ...item, status: 'error', error: error.detail || 'Error al subir' }
              : item
          )
        );
      }
    }

    // Limpiar cola después de 3 segundos
    setTimeout(() => {
      setUploadQueue([]);
      onUploadComplete();
    }, 3000);
  };

  const removeFromQueue = (file: File) => {
    setUploadQueue(prev => prev.filter(item => item.file !== file));
  };

  return (
    <>
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Zona de subida de archivos"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!isUploading) fileInputRef.current?.click();
          }
        }}
        className={`border-2 border-dashed rounded-xl p-12 transition-all ${isUploading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'} ${
          isDragging
            ? 'border-primary bg-primary/5 scale-[1.02]'
            : 'border-border hover:border-primary/50 hover:bg-muted/30'
        }`}
        onClick={() => { if (!isUploading) fileInputRef.current?.click(); }}
      >
        <motion.div
          animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center size-16 bg-primary/10 rounded-full mb-4">
            <Upload className="size-8 text-primary" strokeWidth={2} />
          </div>
          <h3 className="text-foreground mb-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 500 }}>
            {isDragging ? 'Suelta los archivos aquí' : 'Arrastra archivos o haz clic'}
          </h3>
          <p className="text-muted-foreground" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
            Soporta todo tipo de archivos
          </p>
        </motion.div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Cola de subida */}
      <AnimatePresence>
        {uploadQueue.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-6 right-6 bg-card border border-border rounded-xl shadow-2xl p-4 max-w-md z-50"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-foreground" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 500 }}>
                Subiendo archivos ({uploadQueue.filter(i => i.status === 'uploading').length})
              </h4>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {uploadQueue.map((item) => (
                <motion.div
                  key={`${item.file.name}-${item.file.size}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-3 p-2 bg-muted/50 rounded-lg"
                >
                  {item.status === 'uploading' && (
                    <div className="size-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin shrink-0" />
                  )}
                  {item.status === 'success' && (
                    <CheckCircle className="size-5 text-green-600 shrink-0" />
                  )}
                  {item.status === 'error' && (
                    <AlertCircle className="size-5 text-destructive shrink-0" />
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-foreground truncate" style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem' }}>
                      {item.file.name}
                    </p>
                    {item.status === 'uploading' && uploadProgress && (
                      <div className="mt-1 h-1 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress.percentage}%` }}
                          className="h-full bg-primary"
                        />
                      </div>
                    )}
                    {item.status === 'error' && (
                      <p className="text-destructive text-xs mt-1">{item.error}</p>
                    )}
                  </div>

                  {item.status !== 'uploading' && (
                    <button
                      onClick={() => removeFromQueue(item.file)}
                      className="p-1 hover:bg-muted rounded transition-colors shrink-0"
                    >
                      <X className="size-4 text-muted-foreground" />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

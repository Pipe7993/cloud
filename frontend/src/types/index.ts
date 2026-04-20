// ==================== ENTIDADES DEL BACKEND ====================

export interface Usuario {
  id: number;
  usuario: string;
  rol?: string;
  password?: string; // Solo en registro/login
  fecha_creacion: string;
  almacenamiento_usado?: number;
  almacenamiento_limite?: number;
}

export interface Archivo {
  id: number;
  nombre: string;
  ruta: string;
  tipo: string;
  tamaño: number;
  fecha_subida: string;
  id_usuario: number;
  id_carpeta?: number | null;
}

export interface Carpeta {
  id: number;
  nombre: string;
  id_usuario: number;
  id_carpeta_padre: number | null;
  fecha_creacion?: string;
  destacado?: boolean;
}

// ==================== AUTENTICACIÓN ====================

export interface LoginCredentials {
  usuario: string;
  password: string;
}

export interface RegisterData {
  usuario: string;
  password: string;
  almacenamiento_limite?: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  usuario: Usuario;
}

export interface AuthContextType {
  user: Usuario | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshProfile?: () => Promise<void>;
}

// ==================== UI TYPES ====================

export type ViewMode = 'grid' | 'list';

export type FileType = 'image' | 'document' | 'music' | 'video' | 'archive' | 'other';

export interface BreadcrumbItem {
  id: number | null;
  nombre: string;
}

export interface FileSystemItem {
  id: number;
  nombre: string;
  tipo: 'file' | 'folder';
  fileType?: FileType;
  size?: number;
  fecha: string;
  starred?: boolean;
  destacado?: boolean;
  id_carpeta_padre?: number | null;
}

// ==================== API RESPONSES ====================

export interface ApiError {
  detail: string;
  status?: number;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface FileUploadResponse {
  archivo: Archivo;
  message: string;
}

export interface CarpetaResponse {
  carpeta: Carpeta;
  message: string;
}

// ==================== HOOKS ====================

export interface UseFileExplorerReturn {
  items: FileSystemItem[];
  currentFolder: Carpeta | null;
  breadcrumbs: BreadcrumbItem[];
  isLoading: boolean;
  error: string | null;
  navigateToFolder: (folderId: number | null) => void;
  refreshItems: () => Promise<void>;
  deleteItem: (id: number, tipo: 'file' | 'folder') => Promise<void>;
  createFolder: (nombre: string, destacado?: boolean) => Promise<void>;
  updateFolderDestacado?: (id: number, destacado: boolean) => Promise<void>;
  moveItem?: (id: number, tipo: 'file' | 'folder', carpetaDestinoId: number | null) => Promise<void>;
}

export interface UseFileUploadReturn {
  uploadFile: (file: File, carpetaId?: number | null) => Promise<void>;
  uploadProgress: UploadProgress | null;
  isUploading: boolean;
  error: string | null;
}

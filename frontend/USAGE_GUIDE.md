# 📘 Guía de Uso - Archivo Frontend

## 🎯 Inicio Rápido

### 1. Configurar Backend

Asegúrate de que tu backend FastAPI esté corriendo en el puerto especificado:

```bash
# En tu proyecto FastAPI
uvicorn main:app --reload --port 8000
```

### 2. Configurar Frontend

```bash
# Crear archivo .env
cp .env.example .env

# Editar .env con tu URL de backend
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env

# Instalar dependencias
pnpm install

# Ejecutar
pnpm dev
```

## 🔐 Flujo de Autenticación

### Registro de Usuario

```typescript
// El componente Register maneja esto automáticamente
// src/app/components/auth/Register.tsx

const handleRegister = async () => {
  await register({ usuario: 'miusuario', password: 'mipassword' });
  // Después del registro exitoso, se hace login automático
};
```

### Login

```typescript
// El componente Login maneja esto automáticamente
// src/app/components/auth/Login.tsx

const handleLogin = async () => {
  await login({ usuario: 'miusuario', password: 'mipassword' });
  // Se guarda el token y el usuario en localStorage
  // Se redirige al dashboard automáticamente
};
```

### Acceso al Usuario Autenticado

```typescript
import { useAuth } from '@context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <div>
      {isAuthenticated && <p>Hola, {user?.usuario}</p>}
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  );
}
```

## 📁 Gestión de Archivos

### Usar el FileExplorer

```typescript
// Ya integrado en DashboardPage
import { FileExplorer } from '@components/dashboard/FileExplorer';

function Dashboard() {
  return <FileExplorer />;
}
```

### Hook useFileExplorer

```typescript
import { useFileExplorer } from '@hooks/index';

function MyFileManager() {
  const {
    items,              // Array de archivos y carpetas
    currentFolder,      // Carpeta actual (null = raíz)
    breadcrumbs,        // Ruta de navegación
    isLoading,          // Estado de carga
    error,              // Mensaje de error
    navigateToFolder,   // Función para navegar a carpeta
    refreshItems,       // Recargar contenido
    deleteItem,         // Eliminar archivo/carpeta
    createFolder,       // Crear nueva carpeta
  } = useFileExplorer();

  return (
    <div>
      {items.map(item => (
        <div key={item.id} onClick={() => {
          if (item.tipo === 'folder') {
            navigateToFolder(item.id);
          }
        }}>
          {item.nombre}
        </div>
      ))}
    </div>
  );
}
```

### Subir Archivos

```typescript
import { useFileUpload } from '@hooks/index';

function UploadButton() {
  const { uploadFile, uploadProgress, isUploading } = useFileUpload();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file, carpetaId); // carpetaId puede ser null
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} />
      {isUploading && <p>Subiendo... {uploadProgress?.percentage}%</p>}
    </div>
  );
}
```

### Descargar Archivos

```typescript
import { fileService } from '@services/index';

async function downloadFile(archivoId: number, nombre: string) {
  try {
    await fileService.downloadFile(archivoId, nombre);
    // El archivo se descarga automáticamente
  } catch (error) {
    console.error('Error al descargar:', error);
  }
}
```

## 📂 Gestión de Carpetas

### Crear Carpeta

```typescript
import { folderService } from '@services/index';

async function crearCarpeta(nombre: string, padreId?: number | null) {
  try {
    const response = await folderService.createFolder(nombre, padreId);
    console.log('Carpeta creada:', response.carpeta);
  } catch (error) {
    console.error('Error:', error);
  }
}
```

### Navegar por Carpetas

```typescript
const { navigateToFolder, breadcrumbs } = useFileExplorer();

// Ir a raíz
navigateToFolder(null);

// Ir a carpeta específica
navigateToFolder(123);

// Mostrar breadcrumb
breadcrumbs.map(item => (
  <button onClick={() => navigateToFolder(item.id)}>
    {item.nombre}
  </button>
));
```

## 🎨 Componentes Principales

### FileItem

```typescript
import { FileItem } from '@components/dashboard/FileItem';

<FileItem
  item={fileSystemItem}
  viewMode="grid" // o "list"
  isSelected={false}
  onSelect={() => handleSelect(item.id)}
  onOpen={() => handleOpen(item)}
  onDownload={() => handleDownload(item.id, item.nombre)}
  onDelete={() => handleDelete(item.id, item.tipo)}
/>
```

### Breadcrumb

```typescript
import { Breadcrumb } from '@components/dashboard/Breadcrumb';

<Breadcrumb
  items={breadcrumbs}
  onNavigate={(folderId) => navigateToFolder(folderId)}
/>
```

### FileUploadZone (Drag & Drop)

```typescript
import { FileUploadZone } from '@components/dashboard/FileUploadZone';

<FileUploadZone
  currentFolderId={currentFolder?.id || null}
  onUploadComplete={() => refreshItems()}
/>
```

## 🔧 Servicios API

### authService

```typescript
import { authService } from '@services/index';

// Login
const response = await authService.login({ usuario, password });
// response: { access_token, token_type, usuario }

// Registro
const newUser = await authService.register({ usuario, password });

// Logout
authService.logout();

// Verificar si está autenticado
const isAuth = authService.isAuthenticated();

// Obtener usuario actual
const user = authService.getCurrentUser();
```

### fileService

```typescript
import { fileService } from '@services/index';

// Listar archivos de una carpeta
const archivos = await fileService.getFiles(carpetaId);

// Subir archivo
await fileService.uploadFile(file, carpetaId, (percentage) => {
  console.log(`Progreso: ${percentage}%`);
});

// Descargar archivo
await fileService.downloadFile(archivoId, 'documento.pdf');

// Eliminar archivo
await fileService.deleteFile(archivoId);

// Renombrar archivo
await fileService.renameFile(archivoId, 'nuevo_nombre.pdf');

// Mover archivo a otra carpeta
await fileService.moveFile(archivoId, nuevaCarpetaId);
```

### folderService

```typescript
import { folderService } from '@services/index';

// Listar carpetas
const carpetas = await folderService.getFolders(carpetaPadreId);

// Crear carpeta
await folderService.createFolder('Mi Carpeta', carpetaPadreId);

// Eliminar carpeta
await folderService.deleteFolder(carpetaId);

// Obtener ruta completa (para breadcrumb)
const path = await folderService.getFolderPath(carpetaId);

// Obtener contenido completo (carpetas + archivos)
const { carpetas, archivos } = await folderService.getFolderContents(carpetaId);
```

## 🎭 Manejo de Estados

### Loading States

```typescript
const { isLoading } = useFileExplorer();

{isLoading ? (
  <div>Cargando...</div>
) : (
  <FileList items={items} />
)}
```

### Error Handling

```typescript
const { error } = useFileExplorer();

{error && <div className="error">{error}</div>}
```

### Notificaciones Toast

```typescript
import { toast } from 'sonner';

// Éxito
toast.success('Archivo subido correctamente');

// Error
toast.error('Error al eliminar el archivo');

// Info
toast.info('Procesando...');

// Warning
toast.warning('El archivo es muy grande');
```

## 🛠️ Personalización

### Cambiar Vista (Grid/List)

```typescript
const [viewMode, setViewMode] = useState<ViewMode>('grid');

<button onClick={() => setViewMode('grid')}>Grid</button>
<button onClick={() => setViewMode('list')}>Lista</button>

<FileItem item={item} viewMode={viewMode} />
```

### Filtrado y Búsqueda

```typescript
const [searchQuery, setSearchQuery] = useState('');

const filteredItems = items.filter(item =>
  item.nombre.toLowerCase().includes(searchQuery.toLowerCase())
);

<input
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
  placeholder="Buscar..."
/>
```

## 🔄 Actualizar Contenido

```typescript
const { refreshItems } = useFileExplorer();

// Después de subir un archivo
await uploadFile(file);
await refreshItems();

// Después de crear una carpeta
await createFolder('Nueva Carpeta');
await refreshItems();

// Después de eliminar
await deleteItem(itemId, 'file');
// No es necesario llamar refreshItems(), ya se llama automáticamente
```

## 📱 Responsive Design

Los componentes se adaptan automáticamente:

```typescript
// Desktop: Sidebar visible
// Mobile: Sidebar overlay + botón hamburguesa

const [sidebarOpen, setSidebarOpen] = useState(true);

<button onClick={() => setSidebarOpen(!sidebarOpen)}>
  {sidebarOpen ? <X /> : <Menu />}
</button>
```

## 🚨 Casos de Uso Comunes

### Caso 1: Usuario sube archivo en carpeta específica

```typescript
// 1. Usuario navega a carpeta
navigateToFolder(123);

// 2. Usuario arrastra archivo
<FileUploadZone
  currentFolderId={currentFolder?.id}
  onUploadComplete={() => refreshItems()}
/>

// 3. Archivo se sube automáticamente a carpeta 123
```

### Caso 2: Usuario crea estructura de carpetas

```typescript
// 1. Crear carpeta padre
await createFolder('Proyectos', null);

// 2. Navegar a carpeta creada
navigateToFolder(carpetaId);

// 3. Crear subcarpetas
await createFolder('2026', carpetaId);
await createFolder('2025', carpetaId);
```

### Caso 3: Usuario descarga múltiples archivos

```typescript
const selectedIds = [1, 2, 3];

for (const id of selectedIds) {
  const archivo = items.find(i => i.id === id);
  if (archivo && archivo.tipo === 'file') {
    await fileService.downloadFile(id, archivo.nombre);
  }
}
```

## 📊 Debugging

### Ver estado actual del explorador

```typescript
const explorer = useFileExplorer();

console.log({
  carpetaActual: explorer.currentFolder,
  ruta: explorer.breadcrumbs,
  items: explorer.items,
  cargando: explorer.isLoading,
  error: explorer.error,
});
```

### Ver token y usuario

```typescript
const { user, token, isAuthenticated } = useAuth();

console.log({
  usuario: user,
  token: token?.substring(0, 20) + '...',
  autenticado: isAuthenticated,
});
```

### Ver llamadas API

```typescript
// Todas las llamadas se logean automáticamente en los interceptores
// Ver src/services/api.ts para configurar logging adicional
```

---

**¿Necesitas ayuda?** Consulta el README.md principal o revisa los ejemplos en los componentes.

# pipe-cloud

Servicio de gestión de archivos y carpetas. Proyecto con backend en Python (FastAPI) y frontend en TypeScript (Vite + React).

Estructura principal:

- `backend/`: API, modelos, servicios y migraciones.
- `frontend/`: cliente web en TypeScript + React.

Uso rápido:

1. Backend

   - Activar un entorno Python e instalar dependencias:

     ```bash
     python -m venv .venv
     .venv\Scripts\activate
     pip install -r backend/requirements.txt
     ```

   - Ejecutar migraciones y levantar en desarrollo:

     ```bash
     cd backend
     alembic upgrade head
     python run_dev.py
     ```

2. Frontend

   - Instalar y arrancar:

     ```bash
     cd frontend
     pnpm install
     pnpm dev
     ```

Notas:

- Mantener fuera del control de versiones las carpetas `media/`, entornos virtuales y `node_modules` (hay un `.gitignore` en la raíz que las cubre).
- Para publicar en GitHub: inicializar repo, añadir remoto y hacer push (ver seccion final de este README).

Comandos recomendados para inicializar el repositorio localmente y subir a GitHub:

```bash
git init
git branch -M main
git add .
git commit -m "Initial commit"
# crear un repo en GitHub y luego:
git remote add origin <url-del-repo>
git push -u origin main
```

Si ya tienes carpetas grandes (por ejemplo `backend/media/`) que estén siendo trackeadas, elimina su cache antes de hacer commit inicial:

```bash
git rm -r --cached backend/media
git commit -m "Remove media from repo"
git push
```

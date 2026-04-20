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



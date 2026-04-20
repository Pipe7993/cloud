# Backend — pipe-cloud

Backend implementado con FastAPI, SQLAlchemy y Alembic para migraciones.

Principales carpetas y archivos:

- `app/`: código de la aplicación (routers, modelos, servicios, esquemas, utilidades).
- `alembic/`: migraciones y configuración de Alembic.
- `run_dev.py`: script para ejecutar en modo desarrollo.
- `requirements.txt`: dependencias Python.

Instalación y ejecución (desarrollo):

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python run_dev.py
```

Variables de entorno importantes:

- Configuración de la base de datos y valores secret (ver `app/core/config.py`).
- Evitar incluir `.env` en el control de versiones.

Migraciones:

```bash
alembic revision --autogenerate -m "mensaje"
alembic upgrade head
```

Pruebas y utilidades:

- Scripts de `scripts/` para tareas puntuales (sin integrarlos en CI por defecto).
# Pipe Cloud - Backend

FastAPI backend for a personal cloud (Google Drive-like).

Quick start

1. Create a Python venv and install dependencies:

```bash
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
```

2. Create `.env` from `.env.example` and adjust values (DB, JWT, STORAGE_BASE).

3. Run migrations (not included) or let SQLAlchemy create tables at first run.

4. Start the server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Endpoints

- `POST /auth/register` — register
- `POST /auth/login` — login (returns JWT)
- `POST /files/upload` — upload file (auth)
- `GET /files/download/{file_id}` — download (auth)
- `GET /files/` — list files (auth)
- `DELETE /files/{file_id}` — delete file (auth)
- `POST /folders/` — create folder (auth)
- `GET /folders/` — list folders (auth)

See `app/` for module descriptions.
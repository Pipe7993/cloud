import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .database import engine, Base
from .routers import auth as auth_router, files as files_router, folders as folders_router
import asyncio
import os
from alembic.config import Config  # type: ignore[import]
from alembic import command  # type: ignore[import]
from .database import AsyncSessionLocal
from .utils.security import hash_password
from sqlalchemy import text

logger = logging.getLogger("pipecloud")
logging.basicConfig(level=settings.LOG_LEVEL)


def create_app() -> FastAPI:
    app = FastAPI(title="Pipe Cloud API")

    origins = [o.strip() for o in settings.FRONTEND_ORIGINS.split(',') if o.strip()]
    # Allow wildcard origin in development when FRONTEND_ORIGINS contains '*'
    if any(o == '*' for o in origins):
        allow_origins = ['*']
    else:
        allow_origins = origins

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["Content-Disposition"],
    )

    app.include_router(auth_router.router)
    app.include_router(files_router.router)
    app.include_router(folders_router.router)
    from .routers import users as users_router
    app.include_router(users_router.router)

    return app


app = create_app()


@app.on_event("startup")
async def startup():
    # Run Alembic migrations programmatically (auto-upgrade)
    try:
        cfg_path = os.path.join(os.path.dirname(__file__), '..', 'alembic.ini')
        alembic_cfg = Config(cfg_path)
        # ensure alembic has proper URL
        sync_url = settings.DATABASE_URL.replace('+asyncpg', '')
        alembic_cfg.set_main_option('sqlalchemy.url', sync_url)
        command.upgrade(alembic_cfg, 'head')
        logger.info("Alembic migrations applied")
    except Exception as e:
        logger.exception('Error running alembic migrations: %s', e)
        # Fallback: create tables using SQLAlchemy metadata (useful for development)
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            logger.info('Fallback: created tables via SQLAlchemy Base.metadata.create_all')
        except Exception:
            logger.exception('Fallback create_all also failed')

    # Ensure initial admin user exists
    try:
        async with AsyncSessionLocal() as session:
            res = await session.execute(
                text("SELECT id FROM users WHERE usuario = :u"),
                {"u": settings.ADMIN_USER}
            )
            row_id = res.scalar_one_or_none()
            if not row_id:
                pwd = hash_password(settings.ADMIN_PASSWORD)
                await session.execute(
                    text("INSERT INTO users (usuario, password, almacenamiento_usado, almacenamiento_limite, rol) VALUES (:u, :p, :used, :limit, :rol)"),
                    {"u": settings.ADMIN_USER, "p": pwd, "used": 0, "limit": settings.STORAGE_LIMIT_DEFAULT, "rol": 'administrador'}
                )
                await session.commit()
                logger.info('Initial admin user created')
            else:
                logger.info('Admin user already exists')
    except Exception:
        logger.exception('Error ensuring admin user')


@app.on_event("shutdown")
async def shutdown():
    logger.info("Shutting down application")

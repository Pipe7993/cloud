"""
Set `almacenamiento_limite` to NULL for all users in the database.
Usage:
  python scripts/clear_user_limits.py

This uses the same database URL as the app and requires SQLAlchemy's async engine.
"""
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy import text
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

async def clear_limits():
    db_url = settings.DATABASE_URL
    engine = create_async_engine(db_url, echo=False)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with async_session() as session:
        await session.execute(text("UPDATE users SET almacenamiento_limite = NULL"))
        await session.commit()
        print('Cleared almacenamiento_limite for all users')
    await engine.dispose()

if __name__ == '__main__':
    asyncio.run(clear_limits())

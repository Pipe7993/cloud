from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..models.user import User
from ..utils.security import hash_password, verify_password, create_access_token
from ..core.config import settings
from ..schemas.user import UserCreate


async def register_user(db: AsyncSession, user_in: UserCreate) -> User:
    q = await db.execute(select(User).where(User.usuario == user_in.usuario))
    exists = q.scalars().first()
    if exists:
        raise ValueError("Usuario ya existe")

    limit = user_in.almacenamiento_limite if getattr(user_in, 'almacenamiento_limite', None) is not None else settings.STORAGE_LIMIT_DEFAULT

    user = User(usuario=user_in.usuario, password=hash_password(user_in.password), almacenamiento_usado=0, almacenamiento_limite=limit, rol='usuario')
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def authenticate_user(db: AsyncSession, usuario: str, password: str) -> str | None:
    q = await db.execute(select(User).where(User.usuario == usuario))
    user = q.scalars().first()
    if not user:
        return None
    if not verify_password(password, user.password):
        return None
    token = create_access_token(subject=user.usuario)
    return token

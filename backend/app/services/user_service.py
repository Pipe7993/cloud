from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from ..models.user import User
from ..utils.security import hash_password
from fastapi import HTTPException, status
from ..utils.roles import validate_role


async def list_users(db: AsyncSession) -> list[User]:
    q = await db.execute(select(User).order_by(User.id))
    return q.scalars().all()


async def get_user_by_id(db: AsyncSession, user_id: int) -> User | None:
    q = await db.execute(select(User).where(User.id == user_id))
    return q.scalars().first()


async def create_user(db: AsyncSession, usuario: str, password: str, rol: str = 'usuario', almacenamiento_limite: int | None = None) -> User:
    # check exists
    q = await db.execute(select(User).where(User.usuario == usuario))
    if q.scalars().first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Usuario ya existe')

    rol = validate_role(rol)

    limit = almacenamiento_limite if almacenamiento_limite is not None else None

    u = User(usuario=usuario, password=hash_password(password), rol=rol)
    if limit is not None:
        u.almacenamiento_limite = limit
    db.add(u)
    await db.commit()
    await db.refresh(u)
    return u


async def update_user(db: AsyncSession, user_id: int, **kwargs) -> User:
    u = await get_user_by_id(db, user_id)
    if not u:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')

    if 'password' in kwargs and kwargs['password']:
        u.password = hash_password(kwargs['password'])

    if 'usuario' in kwargs and kwargs['usuario']:
        u.usuario = kwargs['usuario']

    if 'rol' in kwargs and kwargs['rol']:
        u.rol = validate_role(kwargs['rol'])

    if 'almacenamiento_limite' in kwargs and kwargs['almacenamiento_limite'] is not None:
        u.almacenamiento_limite = kwargs['almacenamiento_limite']

    db.add(u)
    await db.commit()
    await db.refresh(u)
    return u


async def delete_user(db: AsyncSession, user_id: int):
    u = await get_user_by_id(db, user_id)
    if not u:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')
    await db.execute(delete(User).where(User.id == user_id))
    await db.commit()
    return True

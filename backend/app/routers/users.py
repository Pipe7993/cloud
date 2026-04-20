from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Annotated
from ..database import get_db
from ..services.user_service import list_users, get_user_by_id, create_user, update_user, delete_user
from ..utils.dependencies import get_current_user
from ..utils.roles import is_admin, validate_role
from ..models.user import User
from ..schemas.user import UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


@router.get('/', response_model=list[UserOut])
async def users_list(db: Annotated[AsyncSession, Depends(get_db)], _admin: Annotated[User, Depends(is_admin)]):
    return await list_users(db)


@router.get('/{user_id}', response_model=UserOut)
async def user_get(user_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    u = await get_user_by_id(db, user_id)
    if not u:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')
    # allow owner or admin
    if current_user.id != u.id and getattr(current_user, 'rol', 'usuario') != 'administrador':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed')
    return u


@router.post('/', response_model=UserOut)
async def user_create(payload: dict, db: Annotated[AsyncSession, Depends(get_db)], _admin: Annotated[User, Depends(is_admin)]):
    usuario = payload.get('usuario')
    password = payload.get('password')
    rol = payload.get('rol', 'usuario')
    almacenamiento_limite = payload.get('almacenamiento_limite', None)
    if not usuario or not password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='usuario and password required')
    # validate role
    rol = validate_role(rol)
    return await create_user(db, usuario, password, rol, almacenamiento_limite)


@router.put('/{user_id}', response_model=UserOut)
async def user_update(user_id: int, payload: UserUpdate, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    # admin or owner
    if current_user.id != user_id and getattr(current_user, 'rol', 'usuario') != 'administrador':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed')
    data = payload.dict(exclude_unset=True)
    if 'rol' in data:
        data['rol'] = validate_role(data['rol'])
    return await update_user(db, user_id, **data)


@router.delete('/{user_id}')
async def user_delete(user_id: int, db: Annotated[AsyncSession, Depends(get_db)], _admin: Annotated[User, Depends(is_admin)]):
    await delete_user(db, user_id)
    return {'ok': True}

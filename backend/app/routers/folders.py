from fastapi import APIRouter, Depends, HTTPException, status, Body
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Annotated
from ..utils.dependencies import get_current_user
from ..database import get_db
from ..services.folder_service import create_folder, list_folders
from ..services.folder_service import get_folders_by_parent, get_folder_by_id, get_folder_path
from ..services.folder_service import update_folder, delete_folder, move_folder
from ..schemas.folder import FolderCreate
from ..models.user import User

router = APIRouter(prefix="/folders", tags=["folders"])


@router.post('/')
async def create(f_in: FolderCreate, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    f = await create_folder(db, f_in.nombre, current_user.id, f_in.id_carpeta_padre, f_in.destacado or False)
    return f


@router.get('/')
async def list_all(db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)], id_carpeta_padre: int | None = None):
    return await get_folders_by_parent(db, current_user.id, id_carpeta_padre)


@router.get('/{folder_id}')
async def get_by_id(folder_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    f = await get_folder_by_id(db, folder_id)
    if not f or f.id_usuario != current_user.id:
        return None
    return f


@router.get('/{folder_id}/path')
async def path(folder_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    p = await get_folder_path(db, folder_id)
    # filter out folders not belonging to user for safety
    return [f for f in p if f.id_usuario == current_user.id]



class FolderUpdate(BaseModel):
    nombre: str | None = None
    id_carpeta_padre: int | None = None
    destacado: bool | None = None


@router.patch('/{folder_id}')
async def patch_folder(
    folder_id: int,
    payload: FolderUpdate,
    db: Annotated[AsyncSession, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    f = await get_folder_by_id(db, folder_id)
    if not f or f.id_usuario != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Folder not found')
    updated = await update_folder(db, folder_id, current_user.id, nombre=payload.nombre, parent_id=payload.id_carpeta_padre, destacado=payload.destacado)
    return updated


@router.delete('/{folder_id}')
async def remove_folder(folder_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    await delete_folder(db, folder_id, current_user.id)
    return {"ok": True}


class MovePayload(BaseModel):
    id_carpeta: int | None = None


@router.put('/{folder_id}/move')
async def move_folder_endpoint(folder_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)], payload: MovePayload = Body(...)):
    moved = await move_folder(db, folder_id, current_user.id, payload.id_carpeta)
    return moved

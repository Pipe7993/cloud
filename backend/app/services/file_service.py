from sqlalchemy.ext.asyncio import AsyncSession
from ..models.file import File as FileModel
from ..utils.storage import save_upload_file, validate_extension
from fastapi import UploadFile, HTTPException, status
from sqlalchemy import select, delete, update
from pathlib import Path
from typing import Tuple
import logging

logger = logging.getLogger(__name__)


async def upload_file(db: AsyncSession, usuario: str, upload_file: UploadFile, carpeta_id: int | None = None) -> Tuple[FileModel, Path]:
    if not validate_extension(upload_file.filename):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Extensión de archivo no permitida")

    # If carpeta_id is given, resolve folder breadcrumb names to place file under that folder
    dest_dir: Path | None = None
    if carpeta_id is not None:
        # walk parents to build names
        from ..models.folder import Folder

        names: list[str] = []
        cur_id = carpeta_id
        while cur_id is not None:
            q = await db.execute(select(Folder).where(Folder.id == cur_id))
            folder = q.scalars().first()
            if not folder:
                break
            names.insert(0, folder.nombre)
            cur_id = folder.id_carpeta_padre

        # pass folder path to save_upload_file; storage will resolve under user base
        dest_dir = Path('/'.join(names)) if names else None

    dest = await save_upload_file(usuario, upload_file, upload_file.filename, dest_dir)
    tamano = dest.stat().st_size
    logger.info('upload_file: usuario=%s filename=%s dest=%s tamano=%s', usuario, upload_file.filename, str(dest), tamano)

    f = FileModel(nombre=upload_file.filename, ruta=str(dest), tipo=upload_file.content_type, tamano=tamano, id_usuario=None, id_carpeta=carpeta_id)
    # We'll set id_usuario after finding user in router
    return f, dest


async def save_file_record(db: AsyncSession, file_model: FileModel, user_id: int) -> FileModel:
    # Attach user and check/update storage usage
    from ..models.user import User
    logger.debug('save_file_record: file id temp=%s, tamano=%s, user_id=%s', getattr(file_model, 'id', None), getattr(file_model, 'tamano', None), user_id)
    file_model.id_usuario = user_id

    q = await db.execute(select(User).where(User.id == user_id))
    user = q.scalars().first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    new_used = (user.almacenamiento_usado or 0) + (file_model.tamano or 0)
    if user.almacenamiento_limite is not None and new_used > user.almacenamiento_limite:
        logger.warning('save_file_record: quota exceeded user=%s used_before=%s file_size=%s limit=%s new_used=%s', user.usuario, user.almacenamiento_usado, file_model.tamano, user.almacenamiento_limite, new_used)
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Storage quota exceeded")

    # Persist file and update user usage in the same transaction
    user.almacenamiento_usado = new_used
    db.add(file_model)
    db.add(user)
    await db.commit()
    await db.refresh(file_model)
    return file_model


async def list_files_for_user(db: AsyncSession, user_id: int, carpeta_id: int | None = None):
    if carpeta_id is None:
        # Only return files that are in the root (no carpeta assigned)
        q = await db.execute(select(FileModel).where(FileModel.id_usuario == user_id, FileModel.id_carpeta == None))
    else:
        q = await db.execute(select(FileModel).where(FileModel.id_usuario == user_id, FileModel.id_carpeta == carpeta_id))
    return q.scalars().all()


async def get_file(db: AsyncSession, file_id: int, user_id: int) -> FileModel | None:
    q = await db.execute(select(FileModel).where(FileModel.id == file_id, FileModel.id_usuario == user_id))
    return q.scalars().first()


async def delete_file(db: AsyncSession, file_id: int, user_id: int):
    f = await get_file(db, file_id, user_id)
    if not f:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")
    # delete physical file
    try:
        Path(f.ruta).unlink(missing_ok=True)
    except Exception:
        pass
    # Decrease user's almacenamiento_usado
    from ..models.user import User
    q = await db.execute(select(User).where(User.id == user_id))
    user = q.scalars().first()
    if user:
        user.almacenamiento_usado = max(0, (user.almacenamiento_usado or 0) - (f.tamano or 0))
        db.add(user)

    await db.execute(delete(FileModel).where(FileModel.id == file_id))
    await db.commit()
    return True


async def move_file(db: AsyncSession, file_id: int, user_id: int, carpeta_dest_id: int | None):
    f = await get_file(db, file_id, user_id)
    if not f:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")
    f.id_carpeta = carpeta_dest_id
    db.add(f)
    await db.commit()
    await db.refresh(f)
    return f

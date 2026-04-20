from sqlalchemy.ext.asyncio import AsyncSession
from ..models.folder import Folder
from sqlalchemy import select
from sqlalchemy import asc
from sqlalchemy import delete as sa_delete
from sqlalchemy import or_
from fastapi import HTTPException, status
from ..models.file import File as FileModel

from ..services.file_service import delete_file as svc_delete_file
from ..utils.storage import user_base_path
import shutil
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


async def create_folder(db: AsyncSession, nombre: str, user_id: int, parent_id: int | None = None, destacado: bool = False) -> Folder:
    f = Folder(nombre=nombre, id_usuario=user_id, id_carpeta_padre=parent_id, destacado=destacado)
    db.add(f)
    await db.commit()
    await db.refresh(f)

    # After creating the DB record, ensure folder exists on disk under user's storage
    try:
        from ..utils.storage import ensure_folder_path_by_names
        # build breadcrumb names including this new folder
        path_objs = await get_folder_path(db, f.id)
        names = [p.nombre for p in path_objs]
        ensure_folder_path_by_names(await _get_username_by_id(db, user_id), names)
    except Exception:
        # don't fail folder creation if disk op fails
        pass

    return f


async def _get_username_by_id(db: AsyncSession, user_id: int) -> str:
    q = await db.execute(select(Folder).where(Folder.id_usuario == user_id))
    # select a folder to get user? better to query users table without import cycle
    # We'll import User lazily
    from ..models.user import User
    q2 = await db.execute(select(User).where(User.id == user_id))
    u = q2.scalars().first()
    return u.usuario if u else 'unknown'


async def list_folders(db: AsyncSession, user_id: int):
    q = await db.execute(select(Folder).where(Folder.id_usuario == user_id).order_by(asc(Folder.id)))
    return q.scalars().all()


async def get_folders_by_parent(db: AsyncSession, user_id: int, parent_id: int | None = None):
    if parent_id is None:
        q = await db.execute(select(Folder).where(Folder.id_usuario == user_id, Folder.id_carpeta_padre == None))
    else:
        q = await db.execute(select(Folder).where(Folder.id_usuario == user_id, Folder.id_carpeta_padre == parent_id))
    return q.scalars().all()


async def get_folder_by_id(db: AsyncSession, folder_id: int) -> Folder | None:
    q = await db.execute(select(Folder).where(Folder.id == folder_id))
    return q.scalars().first()


async def get_folder_path(db: AsyncSession, folder_id: int) -> list[Folder]:
    # Build breadcrumb path by walking parents up to root
    path: list[Folder] = []
    current = await get_folder_by_id(db, folder_id)
    while current is not None:
        path.insert(0, current)
        if current.id_carpeta_padre is None:
            break
        current = await get_folder_by_id(db, current.id_carpeta_padre)
    return path


async def update_folder(db: AsyncSession, folder_id: int, user_id: int, nombre: str | None = None, parent_id: int | None = None, destacado: bool | None = None) -> Folder:
    f = await get_folder_by_id(db, folder_id)
    if not f:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Folder not found')
    if f.id_usuario != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed')

    if nombre is not None:
        f.nombre = nombre
    if parent_id is not None:
        f.id_carpeta_padre = parent_id
    if destacado is not None:
        f.destacado = destacado

    db.add(f)
    await db.commit()
    await db.refresh(f)
    return f


async def delete_folder(db: AsyncSession, folder_id: int, user_id: int):
    f = await get_folder_by_id(db, folder_id)
    if not f:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Folder not found')
    if f.id_usuario != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed')

    # Collect folder ids recursively (children first)
    to_visit = [f.id]
    all_ids: list[int] = []
    idx = 0
    while idx < len(to_visit):
        cur = to_visit[idx]
        all_ids.append(cur)
        q = await db.execute(select(Folder).where(Folder.id_carpeta_padre == cur))
        children = q.scalars().all()
        for c in children:
            to_visit.append(c.id)
        idx += 1

    # Delete files in these folders using file service (to handle disk + usage)
    # Query files belonging to user and in these folders
    from sqlalchemy import select as sa_select
    qf = await db.execute(sa_select(FileModel).where(FileModel.id_carpeta.in_(all_ids), FileModel.id_usuario == user_id))
    files = qf.scalars().all()
    for file in files:
        try:
            await svc_delete_file(db, file.id, user_id)
        except Exception:
            # proceed even if single file deletion fails
            pass

    # Delete folder rows
    await db.execute(sa_delete(Folder).where(Folder.id.in_(all_ids)))
    await db.commit()
    return True


async def move_folder(db: AsyncSession, folder_id: int, user_id: int, new_parent_id: int | None):
    # Move folder to new_parent_id, ensuring no cycles and ownership
    f = await get_folder_by_id(db, folder_id)
    if not f:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Folder not found')
    if f.id_usuario != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed')

    # If moving to root, allow
    if new_parent_id is None:
        f.id_carpeta_padre = None
        db.add(f)
        await db.commit()
        await db.refresh(f)
        return f

    # Ensure target exists and belongs to same user
    target = await get_folder_by_id(db, new_parent_id)
    if not target or target.id_usuario != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Target folder not found')

    # Prevent moving into itself or its descendants
    cur = target
    while cur is not None:
        if cur.id == f.id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot move folder into its own descendant')
        if cur.id_carpeta_padre is None:
            break
        cur = await get_folder_by_id(db, cur.id_carpeta_padre)

    # compute old and new folder paths on disk and move directory
    # get breadcrumb names for old path (including this folder)
    old_path_objs = await get_folder_path(db, f.id)
    old_names = [p.nombre for p in old_path_objs]

    # get breadcrumb names for new parent
    if new_parent_id is None:
        new_names = [f.nombre]
    else:
        parent_path_objs = await get_folder_path(db, new_parent_id)
        new_names = [p.nombre for p in parent_path_objs] + [f.nombre]

    # Update DB parent first
    f.id_carpeta_padre = new_parent_id
    db.add(f)

    # Update file.ruta for all files under this folder subtree after moving disk files
    # Collect all folder ids in subtree (including self)
    to_visit = [f.id]
    all_ids: list[int] = []
    idx = 0
    while idx < len(to_visit):
        cur = to_visit[idx]
        all_ids.append(cur)
        q = await db.execute(select(Folder).where(Folder.id_carpeta_padre == cur))
        children = q.scalars().all()
        for c in children:
            to_visit.append(c.id)
        idx += 1

    # Move directory on disk with logging for diagnostics
    try:
        username = await _get_username_by_id(db, user_id)
        base = user_base_path(username)
        src = (base / Path('/'.join(old_names))).resolve()
        dst = (base / Path('/'.join(new_names))).resolve()
        logger.info('move_folder: user=%s, folder_id=%s, old_names=%s, new_names=%s, src=%s, dst=%s', username, f.id, old_names, new_names, str(src), str(dst))
        if str(src) != str(dst) and src.exists():
            # ensure dst parent exists
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(src), str(dst))
            logger.info('move_folder: moved on disk %s -> %s', str(src), str(dst))

            # Update file paths for files in subtree
            from sqlalchemy import select as sa_select
            qf = await db.execute(sa_select(FileModel).where(FileModel.id_carpeta.in_(all_ids), FileModel.id_usuario == user_id))
            files = qf.scalars().all()
            logger.info('move_folder: found %s files to update paths', len(files))
            for file in files:
                try:
                    old_ruta = Path(file.ruta)
                    # compute relative path from src
                    rel = old_ruta.relative_to(src)
                    new_ruta = (dst / rel).resolve()
                    file.ruta = str(new_ruta)
                    db.add(file)
                except Exception as e:
                    logger.exception('move_folder: failed to update file path for file id %s: %s', getattr(file, 'id', None), e)
                    continue
        else:
            logger.info('move_folder: src does not exist or src == dst; src_exists=%s', src.exists())
    except Exception:
        logger.exception('move_folder: disk move failed')
        # don't fail the move if disk op fails; DB parent already updated
        pass

    await db.commit()
    await db.refresh(f)
    return f

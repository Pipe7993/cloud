import os
from pathlib import Path
from ..core.config import settings
from fastapi import UploadFile, HTTPException, status
import aiofiles


def user_base_path(usuario: str) -> Path:
    base = Path(settings.STORAGE_BASE)
    return (base / usuario).resolve()


async def save_upload_file(usuario: str, upload_file: UploadFile, filename: str, dest_dir: Path | None = None) -> Path:
    if dest_dir is None:
        dest_dir = user_base_path(usuario)
    else:
        # ensure dest_dir is under user's base path
        base = user_base_path(usuario)
        dest_dir = (base / Path(dest_dir)).resolve()

    dest_dir.mkdir(parents=True, exist_ok=True)

    # sanitize filename
    safe_name = os.path.basename(filename)
    dest_path = (dest_dir / safe_name).resolve()

    # ensure no path traversal
    if not str(dest_path).startswith(str(dest_dir)):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file path")

    # size validation: if settings.MAX_UPLOAD_SIZE > 0 enforce limit, otherwise unlimited
    total = 0
    max_size = getattr(settings, 'MAX_UPLOAD_SIZE', 0)

    async with aiofiles.open(dest_path, 'wb') as out_file:
        while True:
            chunk = await upload_file.read(1024 * 64)
            if not chunk:
                break
            total += len(chunk)
            if max_size and max_size > 0 and total > max_size:
                await out_file.close()
                try:
                    dest_path.unlink(missing_ok=True)
                except Exception:
                    pass
                raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File too large")
            await out_file.write(chunk)

    return dest_path


def validate_extension(filename: str) -> bool:
    ext = Path(filename).suffix.lower()
    return ext in settings.allowed_extensions_list


def ensure_user_folder(usuario: str):
    p = user_base_path(usuario)
    p.mkdir(parents=True, exist_ok=True)
    return p


def ensure_folder_path_by_names(usuario: str, names: list[str]):
    """Create nested folder path under user's storage base using the list of folder names."""
    base = user_base_path(usuario)
    cur = base
    for n in names:
        # sanitize name
        safe = os.path.basename(n)
        cur = (cur / safe).resolve()
        if not str(cur).startswith(str(base)):
            # prevent traversal
            raise ValueError("Invalid folder name")
        cur.mkdir(parents=True, exist_ok=True)
    return cur

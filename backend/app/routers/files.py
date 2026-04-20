from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Response, Form, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Annotated
from ..utils.dependencies import get_current_user
from ..database import get_db
from ..services.file_service import upload_file, save_file_record, list_files_for_user, get_file, delete_file, move_file
from ..schemas.file import FileOut
from fastapi.responses import StreamingResponse
from pathlib import Path
from ..models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/files", tags=["files"])


@router.post('/upload', response_model=FileOut)
async def upload_endpoint(upload: Annotated[UploadFile, File(...)], db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)], id_carpeta: Annotated[int | None, Form()] = None):
    file_model, _ = await upload_file(db, current_user.usuario, upload, id_carpeta)
    saved = await save_file_record(db, file_model, current_user.id)
    return saved


@router.get('/', response_model=list[FileOut])
async def list_files(db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)], id_carpeta: int | None = None):
    res = await list_files_for_user(db, current_user.id, id_carpeta)
    return res


@router.get('/download/{file_id}')
async def download_file(file_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    f = await get_file(db, file_id, current_user.id)
    if not f:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='File not found')
    path = Path(f.ruta)
    if not path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='File on disk not found')

    def iterfile():
        with path.open('rb') as fh:
            while True:
                chunk = fh.read(1024 * 64)
                if not chunk:
                    break
                yield chunk

    return StreamingResponse(iterfile(), media_type=f.tipo or 'application/octet-stream', headers={"Content-Disposition": f"attachment; filename=\"{f.nombre}\""})


@router.delete('/{file_id}')
async def delete(file_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)]):
    await delete_file(db, file_id, current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


class MovePayload(BaseModel):
    id_carpeta: int | None = None


@router.put('/{file_id}/move')
async def move_file_endpoint(file_id: int, db: Annotated[AsyncSession, Depends(get_db)], current_user: Annotated[User, Depends(get_current_user)], payload: MovePayload = Body(...)):
    f = await move_file(db, file_id, current_user.id, payload.id_carpeta)
    return f

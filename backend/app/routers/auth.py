from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Annotated
from ..schemas.user import UserCreate, UserOut
from ..schemas.auth import Token
from ..database import get_db, Base
from ..services.auth_service import register_user, authenticate_user
from ..utils.storage import ensure_user_folder
from ..utils.dependencies import get_current_user
from ..models.user import User

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post('/register', response_model=UserOut)
async def register(user_in: UserCreate, db: Annotated[AsyncSession, Depends(get_db)]):
    try:
        user = await register_user(db, user_in)
        ensure_user_folder(user.usuario)
        return user
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post('/login', response_model=Token)
async def login(form_data: UserCreate, db: Annotated[AsyncSession, Depends(get_db)]):
    token = await authenticate_user(db, form_data.usuario, form_data.password)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid credentials')
    return {"access_token": token, "token_type": "bearer"}


@router.get('/me', response_model=UserOut)
async def me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user

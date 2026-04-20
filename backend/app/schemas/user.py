from pydantic import BaseModel
from datetime import datetime


class UserCreate(BaseModel):
    usuario: str
    password: str
    almacenamiento_limite: int | None = None


class UserCreateAdmin(BaseModel):
    usuario: str
    password: str
    rol: str | None = 'usuario'
    almacenamiento_limite: int | None = None


class UserOut(BaseModel):
    id: int
    usuario: str
    rol: str | None = "usuario"
    fecha_creacion: datetime
    almacenamiento_usado: int | None = 0
    almacenamiento_limite: int | None = None

    class Config:
        orm_mode = True


class UserUpdate(BaseModel):
    usuario: str | None = None
    password: str | None = None
    rol: str | None = None
    almacenamiento_limite: int | None = None

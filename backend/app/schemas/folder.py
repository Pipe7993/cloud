from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class FolderCreate(BaseModel):
    nombre: str
    id_carpeta_padre: Optional[int] = None
    destacado: Optional[bool] = False


class FolderOut(BaseModel):
    id: int
    nombre: str
    id_carpeta_padre: Optional[int] = None
    destacado: bool
    fecha_creacion: datetime
    children: List['FolderOut'] = Field(default_factory=list)

    class Config:
        orm_mode = True

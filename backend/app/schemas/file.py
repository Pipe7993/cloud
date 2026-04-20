from pydantic import BaseModel
from datetime import datetime


class FileOut(BaseModel):
    id: int
    nombre: str
    ruta: str
    tipo: str | None
    tamano: int
    id_carpeta: int | None = None
    fecha_subida: datetime

    class Config:
        orm_mode = True

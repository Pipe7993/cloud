from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, BigInteger, func
from sqlalchemy.orm import relationship
from ..database import Base


class File(Base):
    __tablename__ = 'files'

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(512), nullable=False)
    ruta = Column(String(2048), nullable=False)
    tipo = Column(String(128), nullable=True)
    tamano = Column(BigInteger, nullable=False)
    fecha_subida = Column(DateTime(timezone=True), server_default=func.now())
    id_usuario = Column(Integer, ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    id_carpeta = Column(Integer, ForeignKey('folders.id'), nullable=True)

    usuario = relationship('User')
    carpeta = relationship('Folder')

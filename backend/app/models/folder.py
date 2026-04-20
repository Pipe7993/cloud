from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func, Boolean
from sqlalchemy.orm import relationship
from ..database import Base


class Folder(Base):
    __tablename__ = 'folders'

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(256), nullable=False)
    id_usuario = Column(Integer, ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    id_carpeta_padre = Column(Integer, ForeignKey('folders.id'), nullable=True)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    destacado = Column(Boolean, nullable=False, server_default='false')

    usuario = relationship('User')
    parent = relationship('Folder', remote_side=[id], backref='children')

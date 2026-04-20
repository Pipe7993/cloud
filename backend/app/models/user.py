from sqlalchemy import Column, Integer, String, DateTime, func, BigInteger
from ..database import Base


class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, index=True)
    usuario = Column(String(128), unique=True, nullable=False, index=True)
    password = Column(String(256), nullable=False)
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    almacenamiento_usado = Column(BigInteger, nullable=False, server_default="0")
    almacenamiento_limite = Column(BigInteger, nullable=False, server_default=str(100 * 1024 * 1024 * 1024))
    rol = Column(String(20), nullable=False, server_default='usuario')

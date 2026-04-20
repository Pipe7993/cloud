try:
    from pydantic_settings import BaseSettings
except ModuleNotFoundError:
    raise RuntimeError(
        "pydantic-settings is required for this project (pydantic v2). "
        "Install it with `pip install pydantic-settings` or add it to requirements.txt"
    )
from typing import List
import os


class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    STORAGE_BASE: str
    # Max upload size in bytes. Set to 0 or a negative value to disable limit (unlimited).
    MAX_UPLOAD_SIZE: int = 0
    ALLOWED_EXTENSIONS: str = ".jpg,.jpeg,.png,.gif,.pdf,.txt,.md,.zip,.tar,.gz,.mp4,.mov,.avi"

    FRONTEND_ORIGINS: str = "http://localhost:5173"
    LOG_LEVEL: str = "INFO"
    ADMIN_USER: str = "admin"
    ADMIN_PASSWORD: str = "changeme"
    # Default per-user storage limit (bytes). Set to None for unlimited.
    STORAGE_LIMIT_DEFAULT: int | None = None

    class Config:
        env_file = os.path.join(os.path.dirname(__file__), '..', '..', '.env')
        env_file_encoding = 'utf-8'

    @property
    def allowed_extensions_list(self) -> List[str]:
        return [e.strip().lower() for e in self.ALLOWED_EXTENSIONS.split(',') if e.strip()]


settings = Settings()

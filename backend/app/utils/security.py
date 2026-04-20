from passlib.context import CryptContext
from passlib.hash import pbkdf2_sha256
from jose import JWTError, jwt
from datetime import datetime, timedelta, timezone
from ..core.config import settings

# Prefer bcrypt when available; fall back to pbkdf2_sha256 to avoid C extension issues
try:
    import bcrypt as _bcrypt  # type: ignore
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    DEFAULT_SCHEME = "bcrypt"
except Exception:
    pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
    DEFAULT_SCHEME = "pbkdf2_sha256"


def hash_password(password: str) -> str:
    # Ensure password is not longer than bcrypt limit when bcrypt is used
    if isinstance(password, str):
        # If bcrypt is the backend, try to truncate to 72 bytes to avoid bcrypt errors.
        if DEFAULT_SCHEME == "bcrypt":
            b = password.encode('utf-8')
            if len(b) > 72:
                password = b[:72].decode('utf-8', errors='ignore')

    # Attempt to hash using the configured context; if bcrypt backend errors
    # (e.g. due to unexpected byte lengths), fall back to pbkdf2_sha256.
    try:
        return pwd_context.hash(password)
    except ValueError:
        # bcrypt-specific ValueError: try truncating bytes and retry
        try:
            if isinstance(password, str):
                b = password.encode('utf-8')[:72]
                truncated = b.decode('utf-8', errors='ignore')
                return pwd_context.hash(truncated)
        except Exception:
            pass
        # Last-resort: use pbkdf2_sha256 which has no 72-byte limit
        return pbkdf2_sha256.hash(password)
    except Exception:
        # Any other unexpected error: fallback to pbkdf2
        return pbkdf2_sha256.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return pwd_context.verify(plain, hashed)
    except Exception:
        # Fallback verify for pbkdf2_sha256-only hashes
        if hashed.startswith(pbkdf2_sha256.ident):
            return pbkdf2_sha256.verify(plain, hashed)
        raise


def create_access_token(subject: str, expires_minutes: int | None = None) -> str:
    if expires_minutes is None:
        expires_minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES
    expire = datetime.now(tz=timezone.utc) + timedelta(minutes=expires_minutes)
    to_encode = {"sub": subject, "exp": expire}
    encoded = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded


def decode_access_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None

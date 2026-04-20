import os
import sys
from dotenv import load_dotenv

# Ensure backend directory is on sys.path so the 'app' package can be imported
BASE_DIR = os.path.dirname(__file__)
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# Load environment variables from backend/.env if present
load_dotenv(os.path.join(BASE_DIR, ".env"))


def main() -> None:
    import logging
    import uvicorn

    # Import settings to ensure STORAGE_BASE exists and logging level
    try:
        from app.core.config import settings
    except Exception:
        settings = None

    if settings is not None:
        try:
            os.makedirs(settings.STORAGE_BASE, exist_ok=True)
        except Exception:
            pass
        log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)
    else:
        log_level = logging.INFO

    logging.basicConfig(level=log_level)

    uvicorn.run(
        "app.main:app",
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", 8000)),
        reload=True,
        reload_dirs=[os.path.join(BASE_DIR, "app")],
        log_level=logging.getLevelName(log_level).lower(),
    )


if __name__ == "__main__":
    main()

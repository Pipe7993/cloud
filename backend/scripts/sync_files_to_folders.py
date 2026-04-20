import sys
import asyncio
import shutil
from pathlib import Path

# Ensure backend package root is on sys.path so `from app...` imports work
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.database import AsyncSessionLocal
from app.models.file import File as FileModel
from app.models.folder import Folder
from app.models.user import User
from app.utils.storage import user_base_path
from sqlalchemy import select


async def get_folder_names(db, carpeta_id: int | None) -> list[str]:
    names: list[str] = []
    cur = carpeta_id
    while cur is not None:
        q = await db.execute(select(Folder).where(Folder.id == cur))
        folder = q.scalars().first()
        if not folder:
            break
        names.insert(0, folder.nombre)
        cur = folder.id_carpeta_padre
    return names


async def sync():
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(FileModel))
        files = q.scalars().all()

        for f in files:
            # look up user
            q2 = await session.execute(select(User).where(User.id == f.id_usuario))
            user = q2.scalars().first()
            if not user:
                print(f"Skipping file id={f.id}, no user {f.id_usuario}")
                continue

            names = await get_folder_names(session, f.id_carpeta)
            base = user_base_path(user.usuario)
            dest_dir = base
            for n in names:
                dest_dir = dest_dir / Path(n)
            dest_dir.mkdir(parents=True, exist_ok=True)

            expected = (dest_dir / Path(f.nombre)).resolve()
            current = Path(f.ruta)
            try:
                if not current.exists():
                    print(f"File missing on disk for id={f.id}: {current}")
                    continue

                # If already in expected location, skip
                if current.resolve() == expected:
                    print(f"OK id={f.id} already at expected location")
                    continue

                # Move file
                print(f"Moving id={f.id} from {current} -> {expected}")
                shutil.move(str(current), str(expected))

                # update DB ruta
                f.ruta = str(expected)
                session.add(f)
                await session.commit()
            except Exception as e:
                print(f"Error processing file id={f.id}: {e}")


if __name__ == '__main__':
    asyncio.run(sync())

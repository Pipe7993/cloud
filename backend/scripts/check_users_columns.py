import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import asyncio
from app.database import AsyncSessionLocal

async def t():
    async with AsyncSessionLocal() as s:
        from sqlalchemy import text
        r = await s.execute(text('select id, usuario, almacenamiento_usado, almacenamiento_limite from users;'))
        rows = r.fetchall()
        for row in rows:
            print(row)

if __name__ == '__main__':
    asyncio.run(t())

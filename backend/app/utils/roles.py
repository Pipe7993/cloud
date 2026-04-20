from fastapi import HTTPException, status, Depends
from ..utils.dependencies import get_current_user
from ..models.user import User


ALLOWED_ROLES = ('usuario', 'administrador')


def validate_role(role: str) -> str:
    if role is None:
        return 'usuario'
    if role not in ALLOWED_ROLES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid role: {role}")
    return role


async def is_admin(current_user: User = Depends(get_current_user)) -> User:
    if getattr(current_user, 'rol', 'usuario') != 'administrador':
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Admin privileges required')
    return current_user

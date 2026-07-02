from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.db.config.settings import settings
from backend.db.model.user import User


async def authenticate_admin(db: AsyncSession, username: str, password: str) -> User | None:
    result = await db.execute(select(User).where(User.username == username))
    user = result.scalar_one_or_none()
    if user is None:
        return None
    if user.password != password:
        return None
    return user


async def ensure_admin_exists(db: AsyncSession) -> None:
    result = await db.execute(select(User).where(User.username == settings.admin_username))
    user = result.scalar_one_or_none()
    if user is None:
        admin = User(
            username=settings.admin_username,
            password=settings.admin_password,
        )
        db.add(admin)
        await db.flush()

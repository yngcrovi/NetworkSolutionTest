from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.db.config.database import get_db
from backend.db.service.auth_service import authenticate_admin
from backend.schemas.user import AdminLogin, AdminToken

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=AdminToken)
async def login(body: AdminLogin, db: AsyncSession = Depends(get_db)):
    user = await authenticate_admin(db, body.username, body.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    return AdminToken(access_token=f"admin-token-{user.id}")

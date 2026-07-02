from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.config.database import get_db

from backend.db.config.settings import settings
from backend.db.model.task import TaskPriority, TaskStatus
from backend.db.service.auth_service import authenticate_admin
from backend.exceptions import TaskDoneDeleteError, TaskDoneEditError, TaskNotFoundError
from backend.db.service.task_service import (
    create_task,
    delete_task,
    get_task_list,
    update_task_status,
)
from backend.schemas.task import TaskCreate, TaskPaginated, TaskRead, TaskUpdateStatus

router = APIRouter(prefix="/tasks", tags=["tasks"])


async def get_current_admin(
    authorization: str = Header(...),
    db: AsyncSession = Depends(get_db),
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid auth header")
    token = authorization.removeprefix("Bearer ")
    if not token.startswith("admin-token-"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user_id = int(token.split("-")[-1])
    from backend.db.model.user import User
    from sqlalchemy import select

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create_task_endpoint(
    body: TaskCreate,
    _=Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    task = await create_task(db, title=body.title, description=body.description, priority=body.priority)
    return task


@router.get("", response_model=TaskPaginated)
async def list_tasks_endpoint(
    status_filter: TaskStatus | None = Query(None, alias="status"),
    priority: TaskPriority | None = Query(None),
    search: str | None = Query(None),
    sort_by: str | None = Query(None),
    sort_order: str | None = Query("asc"),
    page: int = Query(1, ge=1),
    db: AsyncSession = Depends(get_db),
):
    tasks, total = await get_task_list(
        db,
        status=status_filter,
        priority=priority,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
    )
    total_pages = max(1, (total + settings.page_size - 1) // settings.page_size)
    return TaskPaginated(
        items=[TaskRead.model_validate(t) for t in tasks],
        total=total,
        page=page,
        page_size=settings.page_size,
        total_pages=total_pages,
    )


@router.patch("/{task_id}/status", response_model=TaskRead)
async def update_task_status_endpoint(
    task_id: int,
    body: TaskUpdateStatus,
    _=Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    try:
        task = await update_task_status(db, task_id, body.status)
        return task
    except TaskNotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except TaskDoneEditError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task_endpoint(
    task_id: int,
    _=Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    try:
        await delete_task(db, task_id)
    except TaskNotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except TaskDoneDeleteError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

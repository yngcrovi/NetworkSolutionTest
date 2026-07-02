from datetime import datetime, timezone
from typing import Sequence

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from backend.db.config.settings import settings
from backend.db.model.task import Task, TaskPriority, TaskStatus
from backend.exceptions import TaskDoneDeleteError, TaskDoneEditError, TaskNotFoundError


async def create_task(
    db: AsyncSession,
    title: str,
    description: str,
    priority: TaskPriority,
) -> Task:
    task = Task(
        title=title,
        description=description,
        priority=priority,
        status=TaskStatus.todo,
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    db.add(task)
    await db.flush()
    await db.refresh(task)
    return task


async def get_task_by_id(db: AsyncSession, task_id: int) -> Task | None:
    result = await db.execute(select(Task).where(Task.id == task_id))
    return result.scalar_one_or_none()


async def get_task_list(
    db: AsyncSession,
    status: TaskStatus | None,
    priority: TaskPriority | None,
    search: str | None,
    sort_by: str | None,
    sort_order: str | None,
    page: int,
) -> tuple[Sequence[Task], int]:
    query = select(Task)

    if status is not None:
        query = query.where(Task.status == status)
    if priority is not None:
        query = query.where(Task.priority == priority)
    if search:
        like_pattern = f"%{search}%"
        query = query.where(
            Task.title.ilike(like_pattern) | Task.description.ilike(like_pattern)
        )

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar_one()

    sort_column = Task.created_at
    if sort_by == "priority":
        sort_column = Task.priority
    elif sort_by == "created_at":
        sort_column = Task.created_at

    if sort_order == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column.asc())

    offset = (page - 1) * settings.page_size
    query = query.offset(offset).limit(settings.page_size)

    result = await db.execute(query)
    tasks = result.scalars().all()

    return tasks, total


async def update_task_status(
    db: AsyncSession,
    task_id: int,
    new_status: TaskStatus,
) -> Task:
    task = await get_task_by_id(db, task_id)
    if task is None:
        raise TaskNotFoundError("Task not found")

    if task.status == TaskStatus.done:
        raise TaskDoneEditError("Cannot edit a completed task")

    if new_status == TaskStatus.done:
        task.status = new_status
        task.updated_at = datetime.now(timezone.utc)
        await db.flush()
        await db.refresh(task)
        return task

    task.status = new_status
    task.updated_at = datetime.now(timezone.utc)
    await db.flush()
    await db.refresh(task)
    return task


async def delete_task(db: AsyncSession, task_id: int) -> None:
    task = await get_task_by_id(db, task_id)
    if task is None:
        raise TaskNotFoundError("Task not found")

    if task.status == TaskStatus.done:
        raise TaskDoneDeleteError("Cannot delete a completed task")

    await db.delete(task)
    await db.flush()

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from backend.db.model.task import TaskPriority, TaskStatus


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str = Field(default="", max_length=10000)
    priority: TaskPriority = TaskPriority.medium


class TaskUpdateStatus(BaseModel):
    status: TaskStatus


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    status: TaskStatus
    priority: TaskPriority
    created_at: datetime
    updated_at: datetime


class TaskPaginated(BaseModel):
    items: list[TaskRead]
    total: int
    page: int
    page_size: int
    total_pages: int

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.db.config.database import async_session_factory, engine
from backend.db.model.base import Base
from backend.db.model.task import Task
from backend.db.model.user import User
from backend.db.service.auth_service import ensure_admin_exists
from backend.route import auth_route, task_route


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with async_session_factory() as session:
        await ensure_admin_exists(session)
        await session.commit()
    yield
    await engine.dispose()


app = FastAPI(title="Task Manager API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(task_route.router)
app.include_router(auth_route.router)

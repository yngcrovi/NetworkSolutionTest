from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite+aiosqlite:///./tasks.db"
    admin_username: str = "admin"
    admin_password: str = "admin"
    secret_key: str = "change-me-in-production"
    page_size: int = 10

    class Config:
        env_file = ".env"


settings = Settings()

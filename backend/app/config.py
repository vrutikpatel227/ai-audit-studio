import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

load_dotenv()


class Settings(BaseSettings):
    APP_NAME: str = "AI Audit Studio API"
    API_V1_PREFIX: str = "/api/v1"
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", "sqlite:///./ai_audit_studio.db"
    )
    SECRET_KEY: str = os.getenv(
        "SECRET_KEY", "dev-secret-key-change-in-production-9f8e7d6c"
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    ALLOW_LOCAL_TARGETS: bool = (
        os.getenv("ALLOW_LOCAL_TARGETS", "true").lower() == "true"
    )

    @property
    def CORS_ORIGINS(self) -> list[str]:
        raw = os.getenv("CORS_ORIGINS", "")
        if raw.strip():
            return [o.strip() for o in raw.split(",") if o.strip()]
        return [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]


settings = Settings()

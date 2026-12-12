"""Application settings loaded from backend/.env without exposing secrets."""

import json
from pathlib import Path
from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE_PATH = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    """Typed runtime settings for the CivicBridge API."""

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE_PATH),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )

    DATABASE_URL: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/civicbridge"
    JWT_SECRET_KEY: str = "replace-with-secure-secret-key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    CORS_ORIGINS: Annotated[list[str], NoDecode] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    PILOT_LOCALITY_NAME: str = "Pilot Locality - Sector 1"
    PILOT_CENTER_LAT: float = 20.0
    PILOT_CENTER_LNG: float = 78.0
    PILOT_HALF_SPAN_DEG: float = 0.01

    GEMINI_API_KEY: str = ""
    ENABLE_GEMINI_AI: bool = False

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        """Ensure standard Postgres URLs explicitly target the installed psycopg2 driver."""
        if not isinstance(value, str):
            return value
        url = value.strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg2://" + url[len("postgres://") :]
        if url.startswith("postgresql://"):
            return "postgresql+psycopg2://" + url[len("postgresql://") :]
        if url.startswith("postgresql+psycopg://"):
            return "postgresql+psycopg2://" + url[len("postgresql+psycopg://") :]
        return url

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        """Parse comma-separated or JSON-array CORS origins cleanly."""
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return []
            if stripped.startswith("["):
                parsed = json.loads(stripped)
                if isinstance(parsed, list):
                    return [str(item).strip() for item in parsed if str(item).strip()]
            return [item.strip() for item in stripped.split(",") if item.strip()]
        return ["http://localhost:5173", "http://127.0.0.1:5173"]


settings = Settings()

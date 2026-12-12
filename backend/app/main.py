"""FastAPI entrypoint for the CivicBridge API."""

from fastapi import Depends, FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.locality import get_pilot_locality
from app.db.session import get_db

app = FastAPI(
    title="CivicBridge API",
    version="0.1.0",
    description="Dual-scope civic issue reporting and SLA governance platform.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["meta"])
def read_root() -> dict:
    """Return basic service metadata."""
    return {
        "service": "civicbridge-api",
        "title": "CivicBridge API",
        "version": "0.1.0",
        "status": "running",
    }


@app.get("/health", tags=["health"])
def health_check(db: Session = Depends(get_db)) -> JSONResponse:
    """Verify live PostgreSQL connectivity via SQLAlchemy."""
    try:
        db.execute(text("SELECT 1"))
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "status": "ok",
                "service": "civicbridge-api",
                "database": "connected",
            },
        )
    except SQLAlchemyError:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "degraded",
                "service": "civicbridge-api",
                "database": "unreachable",
            },
        )


@app.get("/locality", tags=["locality"])
def read_locality() -> dict:
    """Return active pilot locality bounds, map center, and generic sub-zones."""
    return get_pilot_locality()

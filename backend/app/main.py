from fastapi import FastAPI, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
import uvicorn

from app.core.config import settings
from app.core.database import SessionLocal
from app.api.v1.api import api_router

# Créer l'application FastAPI
app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json" if settings.DEBUG else None,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key", "Accept"],
)

# Inclure les routes API
app.include_router(api_router, prefix=settings.API_V1_STR)


# Route de santé
@app.get("/")
async def root():
    return {
        "message": "Vehicle Management API",
        "version": settings.VERSION,
    }


@app.get("/health")
async def health_check():
    db = None
    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        return {"status": "healthy"}
    except Exception:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "unhealthy", "db": "unreachable"},
        )
    finally:
        if db is not None:
            db.close()


if __name__ == "__main__":
    uvicorn.run(  # pragma: no cover — manual launcher, not exercised by tests
        "app.main:app",
        host="127.0.0.1",  # launcher manuel local; le conteneur Docker passe par run.py (0.0.0.0) et le mapping 8055:8000
        port=8000,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower()
    )

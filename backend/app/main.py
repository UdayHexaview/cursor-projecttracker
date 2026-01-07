from fastapi import FastAPI, Request, status, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from sqlalchemy.orm import Session
from contextlib import asynccontextmanager
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.api.v1 import api_router
from app.models import Project
from datetime import datetime
import uuid


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events."""
    # Startup
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield
    # Shutdown (if needed)


app = FastAPI(
    title="Project Tracker API",
    description="Backend API for Project Tracker application",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router, prefix="/api/v1")


def seed_database():
    """Seed the database with initial projects if empty."""
    db: Session = SessionLocal()
    try:
        # Check if database is empty
        project_count = db.query(Project).count()
        
        if project_count == 0:
            # Create seed projects
            seed_projects = [
                Project(
                    id=str(uuid.uuid4()),
                    name="Project Alpha",
                    archived_at=None,
                    created_at=datetime(2024, 1, 1, 10, 0, 0)
                ),
                Project(
                    id=str(uuid.uuid4()),
                    name="Project Beta",
                    archived_at=None,
                    created_at=datetime(2024, 1, 15, 14, 30, 0)
                ),
                Project(
                    id=str(uuid.uuid4()),
                    name="Project Gamma",
                    archived_at=datetime(2024, 2, 1, 12, 0, 0),
                    created_at=datetime(2024, 1, 10, 9, 0, 0)
                ),
                Project(
                    id=str(uuid.uuid4()),
                    name="Project Delta",
                    archived_at=None,
                    created_at=datetime(2024, 2, 5, 11, 15, 0)
                ),
                Project(
                    id=str(uuid.uuid4()),
                    name="Project Epsilon",
                    archived_at=datetime(2024, 2, 10, 16, 45, 0),
                    created_at=datetime(2024, 1, 20, 13, 0, 0)
                ),
            ]
            
            for project in seed_projects:
                db.add(project)
            
            db.commit()
            print(f"Seeded database with {len(seed_projects)} projects")
    finally:
        db.close()


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Custom HTTPException handler to match API contract format."""
    # If detail is already in the correct format (has "error" key), return as-is
    if isinstance(exc.detail, dict) and "error" in exc.detail:
        return JSONResponse(
            status_code=exc.status_code,
            content=exc.detail
        )
    # Otherwise, wrap in error format
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": "HTTP_ERROR",
                "message": str(exc.detail) if exc.detail else "An error occurred"
            }
        }
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler for unhandled errors."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "Unexpected error occurred"
            }
        }
    )


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Project Tracker API"}


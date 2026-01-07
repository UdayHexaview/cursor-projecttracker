from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
from app.db.session import get_db
from app.schemas.project import (
    ProjectResponse,
    ArchiveResponse,
    ErrorResponse,
    ErrorDetail
)
from app.services.project_service import (
    get_all_projects,
    archive_project,
    ProjectNotFoundError
)

router = APIRouter()


def format_datetime_iso8601(dt) -> Optional[str]:
    """Format datetime to ISO 8601 string."""
    if dt is None:
        return None
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


@router.get("", response_model=List[ProjectResponse], status_code=status.HTTP_200_OK)
def list_projects(db: Session = Depends(get_db)):
    """
    List all projects.
    
    Returns all projects (both active and archived).
    """
    projects = get_all_projects(db)
    return [
        ProjectResponse(
            id=project.id,
            name=project.name,
            archived_at=format_datetime_iso8601(project.archived_at),
            created_at=format_datetime_iso8601(project.created_at)
        )
        for project in projects
    ]


@router.post("/{project_id}/archive", response_model=ArchiveResponse, status_code=status.HTTP_200_OK)
def archive_project_endpoint(
    project_id: str,
    db: Session = Depends(get_db)
):
    """
    Archive a project. Idempotent operation.
    
    If the project is already archived, returns the existing archived_at timestamp.
    """
    # Validate UUID format
    try:
        uuid.UUID(project_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": {
                    "code": "INVALID_PROJECT_ID",
                    "message": "Invalid project identifier"
                }
            }
        )
    
    try:
        archived_at = archive_project(db, project_id)
        return ArchiveResponse(
            id=project_id,
            archived_at=format_datetime_iso8601(archived_at)
        )
    except ProjectNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={
                "error": {
                    "code": "PROJECT_NOT_FOUND",
                    "message": "Project does not exist"
                }
            }
        )


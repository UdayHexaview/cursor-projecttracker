from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List
from app.models.project import Project


class ProjectNotFoundError(Exception):
    """Raised when a project is not found."""
    pass


def get_all_projects(db: Session) -> List[Project]:
    """Get all projects from the database."""
    return db.query(Project).all()


def archive_project(db: Session, project_id: str) -> datetime:
    """
    Archive a project. Idempotent operation.
    
    Args:
        db: Database session
        project_id: UUID of the project to archive
        
    Returns:
        datetime: The archived_at timestamp (existing if already archived)
        
    Raises:
        ProjectNotFoundError: If project doesn't exist
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if project is None:
        raise ProjectNotFoundError(f"Project with id {project_id} not found")
    
    # Idempotent: if already archived, return existing timestamp
    if project.archived_at is not None:
        return project.archived_at
    
    # Archive the project
    project.archived_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(project)
    
    return project.archived_at


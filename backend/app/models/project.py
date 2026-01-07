from sqlalchemy import Column, String, DateTime
import uuid
from datetime import datetime, timezone
from app.db.base import Base


class Project(Base):
    """Project model representing a project in the database."""
    
    __tablename__ = "projects"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    archived_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    
    def is_archived(self) -> bool:
        """Check if project is archived."""
        return self.archived_at is not None


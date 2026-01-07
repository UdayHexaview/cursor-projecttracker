from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class ProjectResponse(BaseModel):
    """Response schema for a project."""
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "name": "Project Alpha",
                "archived_at": None,
                "created_at": "2024-01-01T10:00:00Z"
            }
        }
    )
    
    id: str
    name: str
    archived_at: Optional[str]  # ISO 8601 string or null
    created_at: str  # ISO 8601 string


class ArchiveResponse(BaseModel):
    """Response schema for archive endpoint."""
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "archived_at": "2024-02-01T12:00:00Z"
            }
        }
    )
    
    id: str
    archived_at: str  # ISO 8601 string


class ErrorDetail(BaseModel):
    """Error detail schema matching API contract."""
    
    code: str
    message: str


class ErrorResponse(BaseModel):
    """Error response schema matching API contract."""
    
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "error": {
                    "code": "PROJECT_NOT_FOUND",
                    "message": "Project does not exist"
                }
            }
        }
    )
    
    error: ErrorDetail


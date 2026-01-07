import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import uuid
from app.db.base import Base
from app.db.session import get_db
from app.models.project import Project
from app.main import app

# Create test database (in-memory SQLite)
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    """Override database dependency for testing."""
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_database():
    """Set up test database before each test."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    """Create test client."""
    return TestClient(app)


@pytest.fixture
def sample_projects():
    """Create sample projects for testing."""
    db = TestingSessionLocal()
    try:
        projects = [
            Project(
                id=str(uuid.uuid4()),
                name="Test Project 1",
                archived_at=None,
                created_at=datetime(2024, 1, 1, 10, 0, 0)
            ),
            Project(
                id=str(uuid.uuid4()),
                name="Test Project 2",
                archived_at=datetime(2024, 2, 1, 12, 0, 0),
                created_at=datetime(2024, 1, 10, 9, 0, 0)
            ),
        ]
        for project in projects:
            db.add(project)
        db.commit()
        # Refresh and access attributes while session is open
        for project in projects:
            db.refresh(project)
        # Extract IDs and archived_at values before closing session
        project_data = [
            {
                "id": project.id,
                "name": project.name,
                "archived_at": project.archived_at.strftime("%Y-%m-%dT%H:%M:%SZ") if project.archived_at else None,
                "created_at": project.created_at.strftime("%Y-%m-%dT%H:%M:%SZ")
            }
            for project in projects
        ]
        return project_data
    finally:
        db.close()


def test_list_projects_empty(client):
    """Test GET /projects with empty database."""
    response = client.get("/api/v1/projects")
    assert response.status_code == 200
    assert response.json() == []


def test_list_projects(client, sample_projects):
    """Test GET /projects returns all projects."""
    response = client.get("/api/v1/projects")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    
    # Check first project (active)
    assert data[0]["name"] == "Test Project 1"
    assert data[0]["archived_at"] is None
    assert data[0]["created_at"] == "2024-01-01T10:00:00Z"
    
    # Check second project (archived)
    assert data[1]["name"] == "Test Project 2"
    assert data[1]["archived_at"] == "2024-02-01T12:00:00Z"
    assert data[1]["created_at"] == "2024-01-10T09:00:00Z"


def test_archive_project_success(client, sample_projects):
    """Test POST /projects/{id}/archive archives an active project."""
    active_project = sample_projects[0]
    
    response = client.post(f"/api/v1/projects/{active_project['id']}/archive")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == active_project["id"]
    assert data["archived_at"] is not None
    
    # Verify project is archived in database
    response = client.get("/api/v1/projects")
    projects = response.json()
    archived_project = next(p for p in projects if p["id"] == active_project["id"])
    assert archived_project["archived_at"] is not None


def test_archive_project_idempotent(client, sample_projects):
    """Test POST /projects/{id}/archive is idempotent."""
    archived_project = sample_projects[1]  # Already archived
    original_archived_at = archived_project["archived_at"]
    
    # First archive call
    response1 = client.post(f"/api/v1/projects/{archived_project['id']}/archive")
    assert response1.status_code == 200
    data1 = response1.json()
    first_archived_at = data1["archived_at"]
    
    # Second archive call (idempotent)
    response2 = client.post(f"/api/v1/projects/{archived_project['id']}/archive")
    assert response2.status_code == 200
    data2 = response2.json()
    second_archived_at = data2["archived_at"]
    
    # Archived timestamps should be the same (idempotent)
    assert first_archived_at == second_archived_at
    assert first_archived_at == original_archived_at


def test_archive_project_not_found(client):
    """Test POST /projects/{id}/archive returns 404 for non-existent project."""
    non_existent_id = str(uuid.uuid4())
    response = client.post(f"/api/v1/projects/{non_existent_id}/archive")
    assert response.status_code == 404
    data = response.json()
    assert data["error"]["code"] == "PROJECT_NOT_FOUND"
    assert data["error"]["message"] == "Project does not exist"


def test_archive_project_invalid_uuid(client):
    """Test POST /projects/{id}/archive returns 400 for invalid UUID."""
    invalid_id = "not-a-valid-uuid"
    response = client.post(f"/api/v1/projects/{invalid_id}/archive")
    assert response.status_code == 400
    data = response.json()
    assert data["error"]["code"] == "INVALID_PROJECT_ID"
    assert data["error"]["message"] == "Invalid project identifier"


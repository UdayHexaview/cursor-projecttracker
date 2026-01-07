# Project Tracker Backend

FastAPI backend implementation for the Project Tracker application.

## Setup

1. Activate the virtual environment:
   ```bash
   # Windows
   .\venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. (Optional) Create a `.env` file with database configuration:
   ```
   DATABASE_URL=sqlite:///./project_tracker.db
   ```

## Running the Server

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

API documentation (Swagger UI): `http://localhost:8000/docs`

## API Endpoints

- `GET /api/v1/projects` - List all projects
- `POST /api/v1/projects/{id}/archive` - Archive a project (idempotent)

See `docs/API_CONTRACT.md` for detailed API specifications.

## Running Tests

```bash
pytest
```

## Project Structure

```
app/
├── main.py              # FastAPI app instance
├── api/v1/endpoints/    # API route handlers
├── core/                # Configuration and settings
├── db/                  # Database session management
├── models/              # SQLAlchemy ORM models
├── schemas/             # Pydantic validation models
└── services/           # Business logic

tests/                   # Test files
```

## Database

The application uses SQLite by default. The database file (`project_tracker.db`) will be created automatically on first run. Seed data is loaded automatically if the database is empty.


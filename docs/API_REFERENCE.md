# Project Tracker API Reference

**Version:** 1.0.0  
**Base URL:** `http://localhost:8000/api/v1`  
**API Documentation:** `http://localhost:8000/docs` (Swagger UI)

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Data Models](#data-models)
4. [Endpoints](#endpoints)
5. [Error Handling](#error-handling)
6. [Postman Examples](#postman-examples)
7. [Frontend Integration Guide](#frontend-integration-guide)

---

## Overview

The Project Tracker API provides endpoints for viewing and archiving projects. The API follows RESTful principles and returns JSON responses.

### Key Features

- **Idempotent Operations**: Archive endpoint is idempotent - multiple requests produce the same result
- **UTC Timestamps**: All timestamps are in ISO 8601 format (UTC)
- **Error Handling**: Consistent error response format across all endpoints
- **CORS Enabled**: Configured for frontend integration

### Content-Type

All requests and responses use `application/json`.

---

## Authentication

**No authentication required.** The API is currently open (as per PRD requirements).

---

## Data Models

### Project

Represents a project in the system.

| Field        | Type                      | Description                          |
|--------------|---------------------------|--------------------------------------|
| `id`         | string (UUID)             | Unique project identifier             |
| `name`       | string                    | Project name                         |
| `archived_at`| string (ISO 8601) \| null | Archive timestamp (null if active)  |
| `created_at` | string (ISO 8601)         | Creation timestamp                   |

### Project State

- **Active Project**: `archived_at === null`
- **Archived Project**: `archived_at !== null` (read-only)

### Example Project Object

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Project Alpha",
  "archived_at": null,
  "created_at": "2024-01-01T10:00:00Z"
}
```

### Archive Response

Response format for archive operations.

| Field        | Type            | Description              |
|--------------|-----------------|--------------------------|
| `id`         | string (UUID)   | Project identifier        |
| `archived_at`| string (ISO 8601)| Archive timestamp       |

### Error Response

Standard error response format.

| Field     | Type   | Description                    |
|-----------|--------|--------------------------------|
| `error`   | object | Error details                  |
| `error.code` | string | Error code (e.g., `PROJECT_NOT_FOUND`) |
| `error.message` | string | Human-readable error message |

---

## Endpoints

### 1. List Projects

Retrieve all projects (both active and archived).

**Endpoint:** `GET /projects`

**Request:**

```http
GET /api/v1/projects HTTP/1.1
Host: localhost:8000
```

**Response: 200 OK**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Project Alpha",
    "archived_at": null,
    "created_at": "2024-01-01T10:00:00Z"
  },
  {
    "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "name": "Project Beta",
    "archived_at": "2024-02-01T12:00:00Z",
    "created_at": "2024-01-15T14:30:00Z"
  }
]
```

**Notes:**

- Returns an array of projects
- Includes both active (`archived_at: null`) and archived projects
- Projects are returned in database order
- Empty array `[]` is returned if no projects exist

---

### 2. Archive Project

Archive a project. This operation is **idempotent**.

**Endpoint:** `POST /projects/{id}/archive`

**Path Parameters:**

| Parameter | Type   | Required | Description           |
|-----------|--------|----------|-----------------------|
| `id`      | string (UUID) | Yes | Project identifier |

**Request:**

```http
POST /api/v1/projects/550e8400-e29b-41d4-a716-446655440000/archive HTTP/1.1
Host: localhost:8000
Content-Type: application/json
```

**Response: 200 OK** (Case A - Project archived successfully)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "archived_at": "2024-02-01T12:00:00Z"
}
```

**Response: 200 OK** (Case B - Project already archived - Idempotent)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "archived_at": "2024-02-01T12:00:00Z"
}
```

**Important Notes:**

- **Idempotent**: Multiple POST requests to the same endpoint return the same `archived_at` timestamp
- **No State Change**: Archiving an already-archived project does not change the `archived_at` value
- **Same Response**: Both Case A and Case B return identical 200 OK responses
- **Frontend Handling**: Frontend must treat both cases identically - both are success responses

---

## Error Handling

All errors follow a consistent format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

### Error Codes

#### 400 Bad Request - Invalid Project ID

**Response:**

```json
{
  "error": {
    "code": "INVALID_PROJECT_ID",
    "message": "Invalid project identifier"
  }
}
```

**When it occurs:**

- Project ID is not a valid UUID format
- Example: `POST /projects/not-a-uuid/archive`

---

#### 404 Not Found - Project Not Found

**Response:**

```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "Project does not exist"
  }
}
```

**When it occurs:**

- Project ID is valid UUID format but doesn't exist in database
- Example: `POST /projects/00000000-0000-0000-0000-000000000000/archive`

---

#### 500 Internal Server Error

**Response:**

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Unexpected error occurred"
  }
}
```

**When it occurs:**

- Unexpected server error
- Database connection issues
- Other unhandled exceptions

---

## Postman Examples

### Collection Setup

1. **Create a new Collection** named "Project Tracker API"
2. **Set Collection Variables:**
   - `base_url`: `http://localhost:8000/api/v1`
   - `project_id`: (will be set dynamically)

### Request Examples

#### 1. List Projects

**Method:** `GET`  
**URL:** `{{base_url}}/projects`

**Headers:**
```
Content-Type: application/json
```

**Tests (Postman Tests Tab):**

```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response is an array", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.be.an('array');
});

pm.test("Projects have required fields", function () {
    var jsonData = pm.response.json();
    if (jsonData.length > 0) {
        pm.expect(jsonData[0]).to.have.all.keys('id', 'name', 'archived_at', 'created_at');
    }
});

// Save first project ID for archive test
if (pm.response.json().length > 0) {
    pm.collectionVariables.set("project_id", pm.response.json()[0].id);
}
```

---

#### 2. Archive Project (Active)

**Method:** `POST`  
**URL:** `{{base_url}}/projects/{{project_id}}/archive`

**Headers:**
```
Content-Type: application/json
```

**Tests:**

```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has id and archived_at", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.all.keys('id', 'archived_at');
    pm.expect(jsonData.id).to.equal(pm.collectionVariables.get("project_id"));
    pm.expect(jsonData.archived_at).to.not.be.null;
});

pm.test("archived_at is ISO 8601 format", function () {
    var jsonData = pm.response.json();
    var iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
    pm.expect(jsonData.archived_at).to.match(iso8601Regex);
});
```

---

#### 3. Archive Project (Idempotent Test)

**Method:** `POST`  
**URL:** `{{base_url}}/projects/{{project_id}}/archive`

**Headers:**
```
Content-Type: application/json
```

**Pre-request Script:**

```javascript
// Store the current archived_at value
pm.sendRequest({
    url: pm.collectionVariables.get("base_url") + "/projects",
    method: 'GET'
}, function (err, res) {
    if (!err) {
        var projects = res.json();
        var project = projects.find(p => p.id === pm.collectionVariables.get("project_id"));
        if (project && project.archived_at) {
            pm.collectionVariables.set("previous_archived_at", project.archived_at);
        }
    }
});
```

**Tests:**

```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Idempotent - archived_at unchanged", function () {
    var jsonData = pm.response.json();
    var previousArchivedAt = pm.collectionVariables.get("previous_archived_at");
    if (previousArchivedAt) {
        pm.expect(jsonData.archived_at).to.equal(previousArchivedAt);
    }
});
```

---

#### 4. Archive Project - Invalid UUID

**Method:** `POST`  
**URL:** `{{base_url}}/projects/invalid-uuid/archive`

**Headers:**
```
Content-Type: application/json
```

**Tests:**

```javascript
pm.test("Status code is 400", function () {
    pm.response.to.have.status(400);
});

pm.test("Error response format", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('error');
    pm.expect(jsonData.error).to.have.property('code');
    pm.expect(jsonData.error).to.have.property('message');
    pm.expect(jsonData.error.code).to.equal('INVALID_PROJECT_ID');
});
```

---

#### 5. Archive Project - Not Found

**Method:** `POST`  
**URL:** `{{base_url}}/projects/00000000-0000-0000-0000-000000000000/archive`

**Headers:**
```
Content-Type: application/json
```

**Tests:**

```javascript
pm.test("Status code is 404", function () {
    pm.response.to.have.status(404);
});

pm.test("Error response format", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('error');
    pm.expect(jsonData.error.code).to.equal('PROJECT_NOT_FOUND');
});
```

---

## Frontend Integration Guide

### Base Configuration

```javascript
const API_BASE_URL = 'http://localhost:8000/api/v1';

const apiClient = {
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
};
```

### Fetch API Examples

#### List Projects

```javascript
async function listProjects() {
  try {
    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error.message);
    }

    const projects = await response.json();
    return projects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
}
```

#### Archive Project

```javascript
async function archiveProject(projectId) {
  try {
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}/archive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error.message);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error archiving project:', error);
    throw error;
  }
}
```

### Axios Example

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// List projects
export const listProjects = async () => {
  try {
    const response = await api.get('/projects');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.error.message);
    }
    throw error;
  }
};

// Archive project
export const archiveProject = async (projectId) => {
  try {
    const response = await api.post(`/projects/${projectId}/archive`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.error.message);
    }
    throw error;
  }
};
```

### Error Handling Best Practices

```javascript
function handleApiError(error) {
  if (error.response) {
    // API returned an error response
    const { code, message } = error.response.data.error;
    
    switch (code) {
      case 'PROJECT_NOT_FOUND':
        // Handle 404 - project doesn't exist
        return { type: 'not_found', message };
      case 'INVALID_PROJECT_ID':
        // Handle 400 - invalid UUID format
        return { type: 'validation_error', message };
      case 'INTERNAL_ERROR':
        // Handle 500 - server error
        return { type: 'server_error', message };
      default:
        return { type: 'unknown_error', message };
    }
  } else if (error.request) {
    // Request made but no response received
    return { type: 'network_error', message: 'Network error - please check your connection' };
  } else {
    // Error setting up the request
    return { type: 'request_error', message: error.message };
  }
}
```

### Idempotency Handling

```javascript
// The archive endpoint is idempotent - safe to retry
async function archiveProjectWithRetry(projectId, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await archiveProject(projectId);
      return result; // Success - return immediately
    } catch (error) {
      // Only retry on network errors, not API errors
      if (error.type === 'network_error' && i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1))); // Exponential backoff
        continue;
      }
      throw error; // Re-throw if not retryable or max retries reached
    }
  }
}
```

### TypeScript Types

```typescript
interface Project {
  id: string;
  name: string;
  archived_at: string | null;
  created_at: string;
}

interface ArchiveResponse {
  id: string;
  archived_at: string;
}

interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

// Usage
const projects: Project[] = await listProjects();
const archiveResult: ArchiveResponse = await archiveProject(projectId);
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react';

function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);
        const data = await listProjects();
        setProjects(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch projects');
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  const archiveProject = async (projectId: string) => {
    try {
      await archiveProject(projectId);
      // Refresh projects list after archiving
      const updatedProjects = await listProjects();
      setProjects(updatedProjects);
    } catch (err) {
      throw err;
    }
  };

  return { projects, loading, error, archiveProject };
}
```

---

## Testing Checklist

### Postman Testing

- [ ] List projects returns 200 OK
- [ ] List projects returns array format
- [ ] Archive active project returns 200 OK
- [ ] Archive already-archived project returns 200 OK (idempotent)
- [ ] Idempotent test: archived_at remains unchanged on second archive
- [ ] Invalid UUID returns 400 Bad Request
- [ ] Non-existent project returns 404 Not Found
- [ ] Error responses have correct format

### Frontend Integration

- [ ] Projects list displays correctly
- [ ] Archive button works for active projects
- [ ] Archive button disabled/disabled state for archived projects
- [ ] Error messages display correctly
- [ ] Loading states work correctly
- [ ] Idempotent behavior: multiple clicks don't cause issues
- [ ] Network errors handled gracefully

---

## Additional Resources

- **Interactive API Documentation**: `http://localhost:8000/docs`
- **ReDoc Documentation**: `http://localhost:8000/redoc`
- **API Contract**: See `docs/API_CONTRACT.md`
- **PRD**: See `docs/PRD.md`

---

## Support

For issues or questions:
- Backend Owner: Uday Bhardwaj
- API Contract Owner: Shared

---

**Last Updated:** 2024  
**API Version:** 1.0.0


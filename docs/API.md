# To-Do List API Documentation

Base URL: `https://YOUR-APP.onrender.com/api` (local: `http://127.0.0.1:8000/api`)

All endpoints return **JSON**. Always send these headers:

| Header | Value | Required |
|---|---|---|
| `Accept` | `application/json` | Always |
| `Content-Type` | `application/json` | For POST / PUT / PATCH with a body |
| `Authorization` | `Bearer <token>` | For every protected route (🔒) |

The token comes from `/api/login` or `/api/register` (Laravel Sanctum).

## Endpoint summary

| Method | URL | Auth | Description | Success | Errors |
|---|---|---|---|---|---|
| POST | `/api/register` | – | Create an account, returns a token | 201 | 422 |
| POST | `/api/login` | – | Log in, returns a token | 200 | 401, 422 |
| POST | `/api/logout` | 🔒 | Revoke the current token | 200 | 401 |
| GET | `/api/me` | 🔒 | Current user | 200 | 401 |
| GET | `/api/tasks` | 🔒 | List my tasks (search / filters) | 200 | 401 |
| POST | `/api/tasks` | 🔒 | Create a task | 201 | 401, 422 |
| GET | `/api/tasks/{id}` | 🔒 | Show one task | 200 | 401, 403, 404 |
| PUT / PATCH | `/api/tasks/{id}` | 🔒 | Update a task | 200 | 401, 403, 404, 422 |
| DELETE | `/api/tasks/{id}` | 🔒 | Delete a task | 200 | 401, 403, 404 |
| PATCH | `/api/tasks/{id}/toggle` | 🔒 | Switch pending ⇄ done | 200 | 401, 403, 404 |

A user can only see and change **their own** tasks (otherwise `403`).

## Status codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 401 | Missing/invalid token, or wrong login credentials |
| 403 | Task belongs to another user |
| 404 | Task not found |
| 422 | Validation failed (see `errors`) |

---

## Auth

### POST `/api/register`
Request:
```json
{
  "name": "Demo Student",
  "email": "demo@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```
Response `201`:
```json
{
  "message": "Account created successfully.",
  "data": {
    "user": { "id": 1, "name": "Demo Student", "email": "demo@example.com" },
    "token": "1|abcdef..."
  }
}
```

### POST `/api/login`
Request:
```json
{ "email": "demo@example.com", "password": "password123" }
```
Response `200` (same shape as register, message `"Login successful."`).
Wrong credentials → `401`:
```json
{ "message": "Invalid email or password." }
```

### POST `/api/logout` 🔒
Response `200`:
```json
{ "message": "Logged out successfully." }
```

### GET `/api/me` 🔒
Response `200`:
```json
{ "data": { "id": 1, "name": "Demo Student", "email": "demo@example.com" } }
```

---

## Tasks

### Task object
```json
{
  "id": 1,
  "task": "Finish Laravel API documentation",
  "description": "List every endpoint with its payload.",
  "category": "School",
  "priority": "high",
  "due_date": "2026-12-18",
  "completed": false,
  "created_at": "2026-12-16T05:10:00+00:00",
  "updated_at": "2026-12-16T05:10:00+00:00"
}
```

Allowed values: `category` = `School | Daily | Work | Personal`, `priority` = `low | medium | high`, `due_date` = `YYYY-MM-DD`.

### GET `/api/tasks` 🔒
Optional query parameters: `search`, `status` (`pending` or `done`), `category`, `priority`.

Example: `GET /api/tasks?search=laravel&status=pending&category=School`

Response `200`:
```json
{
  "data": [ { "id": 1, "task": "…", "completed": false } ],
  "meta": { "total": 4, "done": 1, "pending": 3 }
}
```

### POST `/api/tasks` 🔒
Request:
```json
{
  "task": "Prepare for the finals demo",
  "description": "Test on a physical device.",
  "category": "School",
  "priority": "high",
  "due_date": "2026-12-20"
}
```
Required: `task`, `category`, `priority`, `due_date`. Optional: `description`.

Response `201`:
```json
{ "data": { "id": 5, "task": "Prepare for the finals demo", "completed": false },
  "message": "Task created successfully." }
```
Validation error `422`:
```json
{
  "message": "The task field is required. (and 1 more error)",
  "errors": {
    "task": ["The task field is required."],
    "due_date": ["The due date field must match the format Y-m-d."]
  }
}
```

### GET `/api/tasks/{id}` 🔒
Response `200`: `{ "data": { …task… } }`

### PUT | PATCH `/api/tasks/{id}` 🔒
Same body as create. With `PATCH` you may send only the fields you want to change, e.g. `{ "priority": "low" }`.

Response `200`: `{ "data": { …task… }, "message": "Task updated successfully." }`

### DELETE `/api/tasks/{id}` 🔒
Response `200`:
```json
{ "message": "Task deleted successfully." }
```

### PATCH `/api/tasks/{id}/toggle` 🔒
No body. Flips `completed`.
Response `200`: `{ "data": { …task… }, "message": "Task marked as done." }`

---

## Error examples

Missing / invalid token → `401`:
```json
{ "message": "Unauthenticated." }
```
Someone else's task → `403`:
```json
{ "message": "You do not have permission to access this task." }
```
Unknown id → `404`:
```json
{ "message": "No query results for model [App\\Models\\Task] 999" }
```

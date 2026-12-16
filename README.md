# To-Do List — Laravel API + React Native (Expo) Mobile App

Finals project for **FREE ELEC. 104 – Integrative Programming and Technologies 2**.
The existing Laravel To-Do List web app now also exposes a RESTful JSON API (Laravel Sanctum),
and a React Native (Expo) companion app uses that same API and database.

## Group members

| Member | Email | Part |
|---|---|---|
| Sharyn Aira Valeroso | airasharyn@gmail.com | Laravel: Sanctum setup, auth endpoints |
| Rizalyn Mae Casia | rizalymaecasia.1@gmail.com | Laravel: Task CRUD API, validation, resources |
| Jeshelle Geromo | jeshellegeromo18@gmail.com | Expo: project setup, navigation, API client, secure token storage |
| Trisha Ann Montalban | trishamontalban03@gmail.com | Expo: login/register, task list, task detail |
| Diana Rose Ares | dianaroseares823@gmail.com | Expo: create/edit/delete form, API docs, README |

## Features

- Web app (Blade): add, edit, delete, complete tasks (unchanged, shares the same database)
- API with token authentication: register, login, logout, me
- Task CRUD per user, with **priority**, **description**, **category**, **due date**
- Search and filters (status, category, priority)
- Mobile: persistent login (SecureStore), task list + detail, create / edit / delete, mark done,
  loading indicators, pull-to-refresh, bottom tabs + stack navigation, validation and network error messages

## 1. Run the Laravel API

Requirements: PHP 8.2+, Composer.

```bash
composer install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=0.0.0.0 --port=8000
```

Demo account (from the seeder): `demo@example.com` / `password123`

Web app: http://127.0.0.1:8000 — API base URL: http://127.0.0.1:8000/api

## 2. Run the mobile app

Requirements: Node.js 20+, the **Expo Go** app on your phone.

```bash
cd mobile
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
# edit .env  ->  EXPO_PUBLIC_API_URL=https://YOUR-API-URL/api
npx expo start -c
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

**Which API URL should I use?**

| Situation | `EXPO_PUBLIC_API_URL` |
|---|---|
| Deployed API (recommended for the demo) | `https://your-app.onrender.com/api` |
| Same Wi‑Fi as your PC | `http://<your-PC-LAN-IP>:8000/api` (run `ipconfig` to find it; start Laravel with `--host=0.0.0.0`) |
| Different networks | A tunnel such as `ngrok http 8000` → `https://xxxx.ngrok-free.app/api` |

After changing `.env`, restart Expo with `npx expo start -c`.

## 3. API documentation

Full documentation with request/response payloads: [`docs/API.md`](docs/API.md)
Postman collection: [`docs/postman/todo-list.postman_collection.json`](docs/postman/todo-list.postman_collection.json)
(import it, run **Login** first — the token is saved automatically).

| Method | URL | Auth | Description |
|---|---|---|---|
| POST | `/api/register` | – | Create account + token |
| POST | `/api/login` | – | Login + token |
| POST | `/api/logout` | Bearer | Revoke token |
| GET | `/api/me` | Bearer | Current user |
| GET | `/api/tasks` | Bearer | List tasks (`search`, `status`, `category`, `priority`) |
| POST | `/api/tasks` | Bearer | Create task |
| GET | `/api/tasks/{id}` | Bearer | Show task |
| PUT/PATCH | `/api/tasks/{id}` | Bearer | Update task |
| DELETE | `/api/tasks/{id}` | Bearer | Delete task |
| PATCH | `/api/tasks/{id}/toggle` | Bearer | Pending ⇄ done |

Headers: `Accept: application/json`, `Content-Type: application/json`, `Authorization: Bearer <token>`.

## Project structure

```
app/Http/Controllers/Api/   AuthController, TaskController (API)
app/Http/Resources/         TaskResource (JSON shape)
routes/api.php              API routes (auth:sanctum)
mobile/                     React Native (Expo) app
  src/api/                  fetch client, auth + task requests
  src/context/              AuthContext (session)
  src/storage/              SecureStore token storage
  src/navigation/           Tabs + Stack navigators
  src/screens/              Login, Register, TaskList, TaskDetail, TaskForm, Profile
docs/                       API.md + Postman collection
```

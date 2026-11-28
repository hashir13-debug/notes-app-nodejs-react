# NoteVault — Fullstack Notes App (Node.js + React.js + MySQL)

A fullstack **Rich-Text Notes Application** built with **Node.js (Express)**, **React.js (Vite)**, **MySQL**, **Pino Logger**, **Socket.IO**, **Mocha/Chai**, **Jest**, and **SonarQube**.

---

## Key Features Implemented

### Core Requirements
- **User Authentication & Authorization**
  - Sign up, log in, and log out using **bcryptjs** password hashing and **JWT** authentication.
  - Strict user isolation: every note is scoped to its authenticated owner (`user_id` foreign key).
- **Rich-Text Note Management (CRUD)**
  - Create, edit, pin, categorize, and delete notes.
  - Built-in **Rich Text Editor** supporting Bold, Italic, Underline, Headings, Bullet/Numbered Lists, Blockquotes, and Clear Formatting.
- **Application Logging with Pino Logger**
  - Structured JSON logging using `pino` and `pino-http` covering HTTP requests/responses, authentication events, note CRUD operations, and unhandled exceptions (with automatic redaction of sensitive headers/passwords).
- **MySQL Database Schema**
  - Relational schema ([schema.sql](./database/schema.sql)) with `users` and `notes` tables, cascading foreign keys, and indexes, plus automatic table initialization in `src/config/db.js`.
- **Global Exception Handling Middleware**
  - Centralized `globalErrorHandler` + `AppError` returning consistent JSON error responses while logging exceptions with Pino.
- **Unit Testing (Backend + Frontend)**
  - **Backend (Mocha + Chai + Sinon)**: 18 unit tests covering **Controllers**, **Services**, and **Repositories (Data Access Layer)**.
  - **Frontend (Jest + React Testing Library)**: Unit tests covering AuthPage, DashboardPage, and RichTextEditor.
- **SonarQube Integration**
  - Configured `sonar-project.properties` for JavaScript/JSX with LCOV coverage paths, local SonarQube container in `docker-compose.yml`, and CI pipeline in `.github/workflows/ci-sonarqube.yml`.
- **Git Branching & Merging Strategy**
  - Clean feature branches (`feature/backend-api`, `feature/mocha-tests`, `feature/react-frontend`, `feature/jest-tests`, `feature/sonarqube-devops`) merged cleanly into `main`.

### Optional / Bonus Features Included
- **Real-Time Updates (Socket.IO)**: Live sync across sessions (`note:created`, `note:updated`, `note:deleted`, `notes:imported`) scoped to each user's private room (`user:<id>`).
- **Export & Import**: Export all user notes to a `.json` file and bulk-import notes from `.json`.
- **Search & Filter**: Filter notes by keyword search, category, and pinned status.

---

## Application Screens

| Screen | Route | Operations |
| :--- | :--- | :--- |
| **Sign Up / Log In** | `/auth` | Registration & authentication forms, JWT session persistence, redirect to Dashboard |
| **Dashboard (List of Notes)** | `/dashboard` | Fetches user-specific notes, search/category/pinned filters, Export/Import JSON, New Note button |
| **Note Editor** | `/notes/new`, `/notes/:id/edit` | Rich text editor, title, category, pin toggle, Save & Cancel buttons returning to Dashboard |
| **User Profile** | `/profile` | Displays user information fetched from `/api/auth/profile` + Logout button |

---

## Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/          # db.js (MySQL2 pool), logger.js (Pino + pino-http)
│   │   ├── controllers/     # authController.js, noteController.js
│   │   ├── errors/          # AppError.js
│   │   ├── middleware/      # authMiddleware.js, errorHandler.js
│   │   ├── repositories/    # userRepository.js, noteRepository.js (MySQL DAL)
│   │   ├── routes/          # authRoutes.js, noteRoutes.js
│   │   ├── services/        # authService.js, noteService.js
│   │   ├── app.js
│   │   └── server.js        # Express + Socket.IO server
│   └── tests/               # Mocha + Chai + Sinon tests (controllers, services, repositories)
├── frontend/
│   └── src/
│       ├── api/             # Axios client with JWT interceptor
│       ├── components/      # Layout (Socket.IO), ProtectedRoute, RichTextEditor
│       ├── context/         # AuthContext
│       ├── pages/           # AuthPage, DashboardPage, NoteEditorPage, ProfilePage
│       ├── services/        # authService, noteService, socketService
│       └── __tests__/       # Jest + React Testing Library unit tests
├── database/
│   └── schema.sql           # MySQL schema (users + notes)
├── .github/workflows/       # CI pipeline (Mocha, Jest, Build, SonarQube)
├── docker-compose.yml       # MySQL 8.0 + SonarQube LTS
└── sonar-project.properties # SonarQube JS/JSX configuration
```

---

## Getting Started

### 1. Start MySQL & SonarQube via Docker
```bash
docker compose up -d
```
> Or import `database/schema.sql` directly into your local MySQL 8 instance.

### 2. Run the Node.js Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
- API runs at: `http://localhost:5001`
- Health Check: `http://localhost:5001/api/health`

### 3. Run the React.js Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Frontend runs at: `http://localhost:5173`

### 4. Run Unit Tests
```bash
# Backend (Mocha + Chai)
cd backend && npm test

# Frontend (Jest)
cd frontend && npm test
```

---

## REST API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/profile` — Get authenticated user profile

### Notes (`/api/notes`) — *Protected by JWT*
- `GET /api/notes` — List user's notes (`?search=`, `?category=`, `?pinned=true`)
- `GET /api/notes/:id` — Get single note by ID
- `POST /api/notes` — Create a rich-text note
- `PUT /api/notes/:id` — Update a note
- `DELETE /api/notes/:id` — Delete a note
- `GET /api/notes/export` — Export user's notes as JSON
- `POST /api/notes/import` — Bulk-import notes from JSON

---

## Author
**Muhammad Hashir** — 10Pearls Shine Program (MERN Track)

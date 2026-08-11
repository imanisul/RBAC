# NexaCRM

A complete, production-ready Role-Based Access Control (RBAC) CRM and Project Management application. This project demonstrates advanced full-stack development practices including robust backend security, containerization, and a modern responsive interface.

## 🌟 Core Features

- **Backend-enforced RBAC**: Three distinct roles (`Admin`, `Manager`, `Employee`) with strict server-side access controls protecting all routes.
- **Secure Authentication**: JWT access tokens, HTTP-only refresh cookies, bcrypt password hashing, and token rotation.
- **Comprehensive CRUD Operations**: Fully functional User, Project, and Task lifecycles with connected data mapping.
- **Advanced Dashboard**: Real-time visualization of MongoDB statistics including Tasks by status and recent system activity.
- **Audit Logging**: Immutable tracking of critical system events (`LOGIN`, `USER_CREATED`, `TASK_DELETED`, etc.).
- **Search, Filter & Pagination**: Server-side pagination, structured filtering, and optimized MongoDB index-backed search across all models.
- **Security Best Practices**: Rate limiting, Helmet protection, Zod validation, XSS mitigation, and CORS configuration.

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod.
- **Backend**: Node.js, Express, TypeScript, Mongoose, Zod, JWT.
- **Database**: MongoDB (Local or Atlas).
- **Tooling**: Docker, Docker Compose, Jest (Testing), Supertest, GitHub Actions (CI/CD).

---

## 🐳 Docker Setup (Recommended)

The entire application is completely containerized.

1. Create your `.env` files in `server/` and `web/` based on the `.env.example` files.
2. Build and start the cluster:
```bash
docker compose up --build
```
3. Access the application:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5001`
- MongoDB: automatically bridged at `mongodb://mongo:27017/nexacrm` for the server container.

---

## 💻 Local Development Setup

If you prefer to run the services individually against a local MongoDB instance:

### 1. Database
Ensure your local MongoDB is running:
```text
mongodb://127.0.0.1:27017/nexacrm
```

### 2. Backend (Server)
```bash
cd server
npm install
npm run dev
```

### 3. Frontend (Web)
```bash
cd web
npm install
npm run dev
```

---

## 🧪 Testing & CI/CD

This repository enforces strict code quality and integration testing.

### Run Unit & Integration Tests
The backend features an isolated testing environment using `MongoMemoryServer` to ensure your development database is never accidentally wiped.

```bash
cd server
npm test
```

### Test Coverage
To generate a comprehensive test coverage report for Authentication, Authorization, RBAC, CRUD, and Services:

```bash
cd server
npm run test:coverage
```

### CI/CD Pipeline
A GitHub Actions workflow is defined in `.github/workflows/ci.yml`. It automatically triggers on every `push` and `pull_request` to verify:
1. TypeScript compilation (`tsc --noEmit`)
2. ESLint checks
3. Unit and Integration tests

---

## 🔍 Search, Filter, & Pagination Architecture

The API uses optimized server-side logic to handle large datasets:
- **Search**: Mongoose regex indexing on text fields (Names, Emails).
- **Filtering**: Structured query parameters (e.g. `/api/tasks?status=IN_PROGRESS&priority=HIGH`).
- **Pagination**: Zero-client-overload fetching. The API responds with strict paginated metadata:
  ```json
  {
    "data": [...],
    "pagination": { "page": 1, "limit": 10, "total": 100, "totalPages": 10 }
  }
  ```

---

## 🎨 Professional UI/UX

The frontend leverages a fully custom Dark Mode Glassmorphic Design System constructed with Tailwind CSS `v4`.
- **Responsive Table Strategy**: Tables horizontally scale effectively, and grid layouts stack on mobile (`375px` to `1440px`).
- **Contrast & Accessibility**: Strict token definitions ensure no "white-on-white" text issues occur across Modals, Inputs, or Dropdowns.
- **Graceful Error States**: API failures are met with visual user-friendly toast notifications and localized error cards, not raw JSON outputs.

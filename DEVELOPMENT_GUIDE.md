# Development Guide

## Environment Setup

1. Clone the repository and open it in your editor.
2. Run `npm run install:all` from the repository root.
3. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.
4. Ensure MongoDB is running locally or configure a MongoDB Atlas URI in `server/.env`.

> **Note:** The backend server gracefully logs a warning if MongoDB is unreachable on startup during early development, while still serving `/api/health`. Make sure MongoDB is connected before working on database-backed endpoints.

## Running in Development

- **Backend**: `npm run dev:server` (runs on `http://localhost:5000` with `tsx watch`)
- **Frontend**: `npm run dev:client` (runs on `http://localhost:5173` with Vite HMR)

## Building for Production

```bash
npm run typecheck
npm run build
```

- `client/dist/` contains the static frontend bundle.
- `server/dist/` contains the compiled CommonJS JavaScript server (`node server/dist/server.js`).

## Coding Conventions

- Keep components small, focused, and reusable.
- Prefer explicit TypeScript interfaces/types over `any`.
- Keep environment-specific configuration centralized in `server/src/config/env.ts` and `client/src/services/api.ts`.
- Never commit `.env` files or secrets to Git.

## Authentication & Demo Login (Development Only)

WorkSphere includes a foundational authentication system using:
- Mongoose `User` model (`server/src/models/User.ts`) with roles: `Admin`, `Client`, `Freelancer`, `Support`.
- Password hashing via Node.js `crypto.scrypt` (`server/src/utils/password.util.ts`).
- HS256 JWT tokens (`server/src/utils/jwt.util.ts`) via `POST /api/v1/auth/register` and `POST /api/v1/auth/login`.
- Auth & role middleware (`server/src/middleware/auth.middleware.ts`).

### Environment Variable
Set a strong `JWT_SECRET` in `server/.env` (required in production):
```env
JWT_SECRET=your-long-random-secret-key
```

### Seed Demo Accounts
With MongoDB running and `NODE_ENV=development`, run:
```bash
npm run seed:demo --prefix server
```
The script is **idempotent** (skips existing emails) and refuses to run when `NODE_ENV=production`.

| Role | Email | Password | Dashboard Path |
| :--- | :--- | :--- | :--- |
| Admin | `admin@demo.worksphere.local` | `DemoPassword123!` | `/admin` |
| Client | `client@demo.worksphere.local` | `DemoPassword123!` | `/client` |
| Freelancer | `freelancer@demo.worksphere.local` | `DemoPassword123!` | `/freelancer` |
| Support | `support@demo.worksphere.local` | `DemoPassword123!` | `/support` |

> **Security:** The Demo Login buttons on `LoginPage.tsx` are strictly gated behind `import.meta.env.DEV` and still authenticate through the real `POST /api/v1/auth/login` endpoint. They are excluded from production builds.

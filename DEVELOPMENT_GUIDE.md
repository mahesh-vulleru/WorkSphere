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

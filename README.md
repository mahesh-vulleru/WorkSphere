# WorkSphere

**WorkSphere** is a modern freelance marketplace connecting independent professionals with ambitious teams and businesses worldwide.

## Quick Start

### Prerequisites
- Node.js >= 18 (recommended: 20+ or 24+)
- npm >= 9
- MongoDB (local instance or MongoDB Atlas)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example env files:
- Copy `server/.env.example` → `server/.env`
- Copy `client/.env.example` → `client/.env`

Update `MONGODB_URI` in `server/.env` to point to your MongoDB instance.

### 3. Run Development Servers
In two separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:client
```

### 4. Verify Health Check
Open `http://localhost:5000/api/health` to verify the Express API is running.

## Available Scripts (Root)

| Script | Description |
| :--- | :--- |
| `npm run install:all` | Install dependencies for both `client` and `server` |
| `npm run dev:client` | Start the Vite React dev server |
| `npm run dev:server` | Start the Express TypeScript dev server with hot reload |
| `npm run build` | Build both backend and frontend for production |
| `npm run typecheck` | Run TypeScript type checks on both packages |

## Documentation

- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) — Folder layout and architectural conventions
- [TECH_STACK.md](./TECH_STACK.md) — Technologies, versions, and rationale
- [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) — Local setup, scripts, and coding guidelines
- [TEAM_WORKFLOW.md](./TEAM_WORKFLOW.md) — Git branching, PRs, and collaboration standards

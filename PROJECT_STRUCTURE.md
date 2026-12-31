# Project Structure

WorkSphere uses a clean separation between `client/` (React + Vite + TypeScript + Tailwind CSS) and `server/` (Node.js + Express + TypeScript + Mongoose).

```text
WorkSphere/
├── client/                      # Frontend application
│   ├── public/                  # Static public assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/          # Navbar, Footer, layout shells
│   │   │   └── landing/         # Hero, FeaturedCategories, etc.
│   │   ├── data/                # Static data (categories, nav links)
│   │   ├── pages/               # Route-level page components
│   │   ├── services/            # API client helpers
│   │   ├── types/               # Shared frontend TypeScript types
│   │   ├── App.tsx              # Root application component
│   │   ├── main.tsx             # React entry point
│   │   └── index.css            # Global styles & Tailwind directives
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/                      # Backend API application
│   ├── src/
│   │   ├── config/              # Env config & MongoDB connection
│   │   ├── controllers/         # Request handlers
│   │   ├── middleware/          # Error handler, 404, etc.
│   │   ├── models/              # Mongoose schemas & models
│   │   ├── routes/              # Express route definitions
│   │   ├── utils/               # Shared backend utilities
│   │   ├── app.ts               # Express app configuration
│   │   └── server.ts            # Entry point & server bootstrap
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── .env.example                 # Root reference for environment variables
├── .gitignore
├── package.json                 # Convenience scripts for root workspace
├── README.md
├── PROJECT_STRUCTURE.md
├── TECH_STACK.md
├── DEVELOPMENT_GUIDE.md
└── TEAM_WORKFLOW.md
```

## Design Principles

- **Modular & Feature-Oriented**: Components and backend layers are organized by responsibility so new features (auth, profiles, gigs, proposals, dashboards) can be added cleanly.
- **Strict TypeScript**: Both `client` and `server` use strict TypeScript settings to catch issues at compile time.
- **Minimal Dependencies**: Only essential, well-maintained packages are included.

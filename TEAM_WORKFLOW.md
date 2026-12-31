# Team Workflow

## Branching Strategy

- `main` — Production-ready, always deployable.
- `develop` — Integration branch for upcoming releases (optional for small teams).
- Feature branches: `feat/<short-description>` (e.g., `feat/landing-page`, `feat/user-auth`)
- Bug fix branches: `fix/<short-description>`
- Documentation/chores: `docs/<topic>` or `chore/<topic>`

## Commit Messages

Use clear, imperative commit messages following Conventional Commits:

- `feat: add featured categories section`
- `fix: handle missing MONGODB_URI gracefully`
- `docs: update local setup instructions`
- `chore: configure eslint and tsconfig`

## Pull Requests

1. Create a focused PR from your feature branch into `main` (or `develop`).
2. Keep PRs small and easy to review.
3. Run `npm run typecheck` and `npm run build` before requesting review.
4. Request at least one teammate review before merging.

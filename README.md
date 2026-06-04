# Bookstore (Monorepo)

## Purpose
This README summarizes the project for reviewers and for feeding to ChatGPT: how the website is built, how to run it, and where to find important code.

## Repository layout
- `packages/client` — React + TypeScript frontend built with Vite and TailwindCSS.
- `packages/server` — Node + TypeScript backend using Hono; serves API and static frontend build.
- `packages/shared` — Shared TypeScript code used by both client and server.

## Architecture & runtime
- Development: run `pnpm dev` at the repo root to start both client (Vite) and server (tsx watch) in parallel.
  - Vite serves the SPA on port `5173` and proxies `/api` to the backend.
  - Server listens on port `3001`, exposes API under `/api/*`, and serves static files from `./dist/public` (production) or `./public` (dev).
- Production: `pnpm build` builds client and server; `pnpm start` runs the server to serve static assets and API.

## Tech stack
- Package manager: `pnpm` (workspaces)
- Frontend: React, TypeScript, Vite, TailwindCSS
- Backend: Hono, TypeScript, `tsx` (dev), Node.js
- DB/ORM: Drizzle ORM + `drizzle-kit` for migrations; runtime uses `sql.js` (SQLite)

## Important files
- Root: `package.json` — workspace scripts (`dev`, `build`, `start`)
- Client: `packages/client/package.json`, `packages/client/vite.config.ts`, `packages/client/src/main.tsx`, `packages/client/src/App.tsx`
- Server: `packages/server/package.json`, `packages/server/src/index.ts` (server entry and static serving), `packages/server/build.mjs`, `packages/server/drizzle/`
- Shared: `packages/shared/src`

## Run & debug (step-by-step)
1. Ensure Node.js (v18+) and `pnpm` are installed: `npm i -g pnpm`.
2. From repo root, install dependencies:

```powershell
pnpm install
```

> On Windows PowerShell, unsigned scripts may be blocked. Use:

```powershell
powershell -ExecutionPolicy Bypass -Command "pnpm install"
```

3. Start development servers (root):

```powershell
pnpm dev
```

- Client (Vite): http://localhost:5173/
- Server (Hono): http://localhost:3001/ (health: `/api/health`)

4. Run a single package:

```powershell
pnpm --filter @bookstore/client dev
pnpm --filter @bookstore/server dev
```

5. Build & run production:

```powershell
pnpm build
pnpm start
```

## API & testing
- Health: `GET /api/health` -> `{ ok: true }`
- Vite proxies `/api` to `http://localhost:3001` during dev (see `packages/client/vite.config.ts`).

## Database
- Migrations and seeds: `packages/server/drizzle/`
- Drizzle commands (from root):

```powershell
pnpm --filter @bookstore/server run db:generate
pnpm --filter @bookstore/server run db:migrate
```

## Notes & gotchas
- Use repo root `pnpm` commands to operate across workspaces.
- Windows PowerShell execution policy may block pnpm script runners; `-ExecutionPolicy Bypass` can be used for local dev.
- For exact server behavior, inspect `packages/server/src/index.ts`.

---
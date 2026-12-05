# User Admin

A user and session management service with a React admin dashboard.

## Structure

```
apps/
  server/     Node.js REST service (bundled with tsdown)
  web/        React app (Vite)
packages/
  shared/     Schemas and types shared by the server and the web app
```

## Quick start (Docker)

Requires only Docker.

```bash
docker compose up --build
```

Open http://localhost:8080. Compose starts Postgres, runs the migrations, then starts the server and the web app (nginx, proxying `/api` to the server). If port 8080 is taken, set `WEB_PORT` in a root `.env` file.

## Local development

Requires Node 22+, pnpm and Docker. Postgres runs in Docker; the server and web app run on the host with hot reload.

```bash
pnpm install
cp .env.example .env
docker compose up -d --wait db
pnpm db:migrate
pnpm dev
```

Open http://localhost:5173. Vite proxies `/api` to the server on port 3000.

All configuration lives in the root `.env`. Postgres is published on `localhost:55432` to avoid clashing with a local Postgres; to use another port, change both `POSTGRES_PORT` and the port in `DATABASE_URL`. Variables set in the shell take precedence over the file.

## Scripts

| Script             | Description                              |
| ------------------ | ---------------------------------------- |
| `pnpm dev`         | Run the server and web app in watch mode |
| `pnpm build`       | Build all packages                       |
| `pnpm typecheck`   | Type-check all packages                  |
| `pnpm format`      | Format with Prettier                     |
| `pnpm db:generate` | Generate a migration from the schema     |
| `pnpm db:migrate`  | Apply pending migrations                 |

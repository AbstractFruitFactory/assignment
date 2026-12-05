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

## Getting started

Requires Node 22+, pnpm and Docker.

```bash
pnpm install
cp .env.example .env
docker compose up -d --wait
pnpm db:migrate
pnpm dev
```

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

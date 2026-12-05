# User Admin

A user and session management service with a React admin dashboard.

## Structure

```
apps/
  server/     Node.js REST service (bundled with tsdown)
  web/        React app (Vite)
packages/
  shared/     Schemas and types Shared by the server and the web app
```

## Getting started

Requires Node 22+ and pnpm.

```bash
pnpm install
pnpm dev
```

## Scripts

| Script           | Description                           |
| ---------------- | ------------------------------------- |
| `pnpm dev`       | Run the API and web app in watch mode |
| `pnpm build`     | Build all packages                    |
| `pnpm typecheck` | Type-check all packages               |
| `pnpm format`    | Format with Prettier                  |

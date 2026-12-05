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

| Script             | Description                                  |
| ------------------ | -------------------------------------------- |
| `pnpm dev`         | Run the server and web app in watch mode     |
| `pnpm build`       | Build all packages                           |
| `pnpm typecheck`   | Type-check all packages                      |
| `pnpm test`        | Run all tests (the server tests need Docker) |
| `pnpm format`      | Format with Prettier                         |
| `pnpm db:generate` | Generate a migration from the schema         |
| `pnpm db:migrate`  | Apply pending migrations                     |

## API

Interactive OpenAPI docs are served at `/api/docs` (http://localhost:8080/api/docs with Docker). Call sign-up or sign-in from the docs page; the browser keeps the session cookie for the requests that follow.

| Method   | Path                 | Auth | Description                                   |
| -------- | -------------------- | ---- | --------------------------------------------- |
| `POST`   | `/api/auth/sign-up`  |      | Register and start a session                  |
| `POST`   | `/api/auth/sign-in`  |      | Start a session                               |
| `GET`    | `/api/auth/session`  | ✓    | Current session and user                      |
| `POST`   | `/api/auth/sign-out` | ✓    | Terminate the current session                 |
| `GET`    | `/api/users`         | ✓    | List users, newest first (`page`, `pageSize`) |
| `GET`    | `/api/users/:id`     | ✓    | Get a user                                    |
| `POST`   | `/api/users`         | ✓    | Create a user                                 |
| `PATCH`  | `/api/users/:id`     | ✓    | Update a user                                 |
| `DELETE` | `/api/users/:id`     | ✓    | Delete a user                                 |
| `GET`    | `/api/health`        |      | Health check, including the database          |

Sign-up and sign-in set the session in an HttpOnly `session` cookie, which the browser sends with every API request. A request without the cookie gets `401 UNAUTHENTICATED`; one whose session has expired or was terminated gets `401 SESSION_ENDED` and the cookie is cleared. Errors use [Problem Details](https://www.rfc-editor.org/rfc/rfc9457) (`application/problem+json`) with a machine-readable `code`, and validation errors list each invalid field.

### Server structure

```
apps/server/src/
  users/      service (index.ts), User type and repository interface, rules, routes
  auth/       service (index.ts), Session type and repository interface, password and
              token helpers, routes and the authentication hook
  db/         everything Postgres: schema, repositories, store, migrations
  http/       error responses (maps errors to Problem Details)
  store.ts    the Store interface: all repositories plus transactions
  errors.ts   AppError
  app.ts      composition: builds the store, services and routes
```

- **Feature code never touches the database.** Each feature owns its types and its repository interface; services and rules depend only on those and on `Store`. All Drizzle code lives in `db/`, which implements the interfaces; only the composition root (`app.ts`, `index.ts`, `migrate.ts`) imports from `db/`.
- **Transactions without leaking the database.** `store.transaction(async ({ users, sessions }) => ...)` gives a use case a set of repositories bound to one transaction, so sign-up, sign-in and user updates are atomic while the service code stays database-agnostic.
- **Rules are pure functions** (`users/rules.ts`), unit-tested without a database. Services orchestrate them with the store.
- **Schemas are shared.** Request and response schemas live in `packages/shared/src/schemas` and drive validation, TypeScript types and the OpenAPI docs, so they cannot drift apart.

## Decisions and assumptions

- **Credentials.** The user domain in the brief has no login identifier, but sign-in needs one. Users therefore also have a unique `email` (trimmed and lowercased) and a `password_hash` (Argon2id).
- **Sessions.** The brief's session id is a random 256-bit token, sent to the browser once by sign-up and sign-in. The database stores only its SHA-256 hash as the session's id, so a database leak does not expose usable sessions. Sessions expire after `SESSION_TTL_HOURS` (default 7 days) and are terminated on sign-out; terminated sessions keep their termination time.
- **Login counter.** Every new session counts as a login, including the one created by sign-up. Users created from the dashboard start at 0.
- **Last update time.** Every write to a user sets `updated_at`, including the login counter, following "last update time must always be updated". The creation time cannot be sent in an update; unknown fields are rejected with 400 rather than ignored.
- **Inactive users.** Inactive users cannot sign in (403). Deactivating a user also ends their open sessions, and a session stops working as soon as its user is inactive.
- **Renaming inactive users** is checked against the stored status. Sending unchanged names is allowed, so a form that submits every field still works, but renaming and reactivating in one request is rejected: reactivate first.
- **Admin.** Every signed-in user is an admin, as in the brief. Admins cannot deactivate or delete themselves, to avoid locking themselves out.
- **Deleting a user** is a hard delete and removes their sessions.
- **Pagination** uses page numbers with a total count, which suits a paged table. An index on `(created_at, id)` keeps the ordering stable and fast.

## Testing

The server tests use Vitest. Domain rules and helpers have unit tests; the API is tested end to end with `app.inject` against a real Postgres started by Testcontainers, so `pnpm test` needs Docker but no other setup. Run `pnpm --filter @app/server test:coverage` for a coverage report.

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

| Script             | Description                                                      |
| ------------------ | ---------------------------------------------------------------- |
| `pnpm dev`         | Run the server and web app in watch mode                         |
| `pnpm build`       | Build all packages                                               |
| `pnpm typecheck`   | Type-check all packages                                          |
| `pnpm test`        | Run unit, component and API tests (the server tests need Docker) |
| `pnpm test:e2e`    | Run the Playwright end-to-end tests against the Docker stack     |
| `pnpm format`      | Format with Prettier                                             |
| `pnpm db:generate` | Generate a migration from the schema                             |
| `pnpm db:migrate`  | Apply pending migrations                                         |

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

## Web app

React 19 with Vite, React Router, TanStack Query and react-hook-form. Styling is plain CSS Modules on top of design tokens (CSS custom properties at the top of `src/global.css`).

```
apps/web/src/
  api/         fetch client, API calls, error messages
  session.ts   session query and sign-up, sign-in and sign-out mutations
  users.ts     user list query and create, update and delete mutations
  theme.ts     theme store: current theme, toggle, persistence
  components/  presentational building blocks (button, text field, alert, ...)
  pages/       pure pages: render from props, no data loading or navigation
  routes/      route components that wire pages to data and navigation,
               plus the session guards
  router.tsx   route table
```

- **Pages are pure.** They receive data and callbacks as props, so they are easy to test and reason about. Data loading, mutations and navigation live in `routes/`.
- **One contract.** Forms validate with the shared zod schemas, and every API response is decoded with them, so dates arrive as `Date` and the client cannot drift from the server. The sign-up form adds the password confirmation check on top of the shared schema, before anything is sent.
- **Dashboard.** `/` lists users, 6 per page, newest first. The page number lives in the URL (`/?page=2`), so reloads and the back button keep it, and the previous page stays on screen while the next one loads. Create, edit and delete happen in native `<dialog>` modals, which give focus handling, Escape and the backdrop for free.
- **Domain rules in the UI.** The server enforces every rule, and the UI avoids running into them: names are locked while a user is inactive, you cannot change your own status or delete yourself, and edits send only the fields that changed.
- **Theme.** Light and dark themes swap the design tokens through a `data-theme` attribute. Without a saved choice the app follows the system setting (and its changes); once a user picks a theme it is saved in `localStorage`. A tiny inline script in `index.html` applies the theme before the first paint, so there is no flash of the wrong theme.
- **Session flow.** On load, `GET /api/auth/session` decides between the app and the auth pages. Without a session, `/` shows sign-up; signed-in users visiting sign-in or sign-up are sent to `/`. Any 401 clears the session and returns to the auth pages.

## Decisions and assumptions

- **Credentials.** The user domain in the brief has no login identifier, but sign-in needs one. Users therefore also have a unique `email` (trimmed and lowercased) and a `password_hash` (Argon2id).
- **Sessions.** The brief's session id is a random 256-bit token, sent to the browser once by sign-up and sign-in. The database stores only its SHA-256 hash as the session's id, so a database leak does not expose usable sessions. Sessions expire after `SESSION_TTL_HOURS` (default 7 days) and are terminated on sign-out; terminated sessions keep their termination time.
- **Login counter.** Every new session counts as a login, including the one created by sign-up. Users created from the dashboard start at 0.
- **Last update time.** Every write to a user sets `updated_at`, including the login counter, following "last update time must always be updated". The creation time cannot be sent in an update; unknown fields are rejected with 400 rather than ignored.
- **Inactive users.** Inactive users cannot sign in (403). Deactivating a user also ends their open sessions, and a session stops working as soon as its user is inactive.
- **Renaming inactive users** is checked against the stored status. Sending unchanged names is allowed, so a form that submits every field still works, but renaming and reactivating in one request is rejected: reactivate first.
- **Admin.** Every signed-in user is an admin, as in the brief. Admins cannot deactivate or delete themselves, to avoid locking themselves out.
- **Deleting a user** is a hard delete and removes their sessions.
- **Session cookie.** The brief asks for the session id to be included in every request; an HttpOnly cookie does that without the web app ever handling the token, so an injected script (XSS) cannot read it. The cookie is `SameSite=Strict`, which stops other sites from making the browser send it (CSRF), and is scoped to `/api`. Strict costs nothing here: the cookie is only needed by the app's own API calls, never on navigation from another site. It is marked `Secure` whenever the request arrives over HTTPS, as reported by the proxy in front of the server.
- **Passwords cannot be changed yet.** The brief has no password change, so the password set at sign-up or by an admin on creation is the user's password. Self-service password change and admin-initiated resets are future work.
- **Pagination** uses page numbers with a total count, which suits a paged table. An index on `(created_at, id)` keeps the ordering stable and fast.

## Testing

Tests guard what would be expensive to break or is likely to break when changed; markup and configuration that fail loudly anyway are not tested.

- **End to end (Playwright).** Each behaviour in the brief has a test in `apps/web/e2e`: sign-up as the default page, moving between sign-up and sign-in, the password confirmation (checked before any request), signing up, in and out, inactive users being refused, the dashboard's 6-per-page pagination, creating, updating and deleting users, the inactive-user and self-protection rules, and the theme surviving a reopen. They run against the Docker stack, which Playwright starts if it is not already running.

  ```bash
  pnpm --filter @app/web exec playwright install chromium   # once
  pnpm test:e2e
  ```

- **API (Vitest).** The server is tested end to end with `app.inject` against a real Postgres started by Testcontainers, covering every domain rule, auth, pagination, validation, error responses and a check that no response ever contains a password hash. Pure domain rules and helpers also have unit tests. Run `pnpm --filter @app/server test:coverage` for a coverage report.
- **Components (Vitest and React Testing Library).** Only UI logic: form validation including the password confirmation, how API errors are shown, and the rules the dashboard reflects (locked names for inactive users, no self status change or delete, sending only changed fields).

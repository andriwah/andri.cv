# Andri Wahyudi portfolio

Minimal TanStack Start foundation using React, TypeScript, Tailwind CSS, custom CSS, and Bun. Portfolio content and visual design are intentionally not part of this foundation wave.

## Requirements

- Bun 1.4.4 (lockfile v1)
- Node.js 22 or newer, as required by the local tooling

## Local development

```bash
bun install --frozen-lockfile
bun run dev
```

The app is served at http://localhost:3000. Route files live in `src/routes`; TanStack Router generates `src/routeTree.gen.ts` during development/build.

## Local PostgreSQL

The local Docker Compose stack runs PostgreSQL 17 on `127.0.0.1:5432` with separate `andri_dev` and `andri_test` databases. Drizzle uses `pg` (node-postgres), the Node-compatible PostgreSQL driver, and keeps its connection in the server-only `src/database/db.server.ts` module.

Keep credentials outside the checkout. Copy `.env.example` to `../portfolio-wave2.env`, replace the local password, and keep both URLs in sync:

```bash
cp .env.example ../portfolio-wave2.env
chmod 600 ../portfolio-wave2.env
bun --env-file=../portfolio-wave2.env run db:up
bun --env-file=../portfolio-wave2.env run db:migrate
bun --env-file=../portfolio-wave2.env --bun run dev
```

The API health route at `/api/health` runs a minimal query and returns only a generic status. It never returns credentials or database errors. Apply the same migration to the isolated test database with `bun --env-file=../portfolio-wave2.env run db:migrate:test`. Stop the local container with `bun --env-file=../portfolio-wave2.env run db:down`; its named volume remains for the next run.

Generate future migration files after changing `src/database/schema.ts` with `bun --env-file=../portfolio-wave2.env run db:generate`. Review the SQL in `drizzle/` and apply it with `db:migrate`; do not use schema push as the migration workflow.

## Checks

```bash
bun run typecheck
bun run lint
bun run build
```

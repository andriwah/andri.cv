# Andri Wahyudi portfolio

TanStack Start portfolio using React, TypeScript, Tailwind CSS, custom CSS, and Bun. The project workflow supports private bilingual drafts, preview, publishing snapshots, and localized public project pages.

Panduan manual lengkap: [CONTEXT-MAP.md](CONTEXT-MAP.md) → [setup lokal A–Z](docs/guides/local-a-to-z.md) → [cara kerja harian](docs/guides/workflow.md) → [development FE/BE](docs/guides/development.md) → [testing](docs/guides/testing.md). [Library](docs/guides/libraries.md) dan [semua folder/config](docs/guides/folders-and-config.md) melengkapi peta tersebut.

## Requirements

- Bun 1.4.4 (current `bun.lock` format version 2)
- Node.js 22 or newer, as required by the local tooling

## Local development

File env aktif pada checkout ini adalah `/home/andriwah/craft/portfolio-wave2.env`, **di luar folder repo**. Periksa keberadaannya dengan `ls -l ../portfolio-wave2.env`. Jika belum ada pada mesin lain, ikuti [setup env](docs/guides/local-a-to-z.md#2-siapkan-env-lokal) terlebih dahulu. Jangan menimpa file yang sudah ada.

Jalankan dari root repo:

```bash
bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun --env-file=../portfolio-wave2.env --bun run dev --host 127.0.0.1
```

Docker Compose memakai env eksternal itu melalui script `db:up`; `db:migrate` menerapkan skema. Aplikasi berjalan di http://127.0.0.1:3000. Lihat [setup lokal A–Z](docs/guides/local-a-to-z.md) untuk migrasi test dan provision owner. Route files live in `src/routes`; TanStack Router generates `src/routeTree.gen.ts` during development/build.

## Local PostgreSQL

The local Docker Compose stack runs PostgreSQL 17 on `127.0.0.1:5432` with separate `andri_dev` and `andri_test` databases. Drizzle uses `pg` (node-postgres), the Node-compatible PostgreSQL driver, and keeps its connection in the server-only `src/database/db.server.ts` module.

Keep credentials outside the checkout. The active env is `../portfolio-wave2.env`; its PostgreSQL password must match both database URLs.

If the external env does not exist yet, create it with `cp .env.example ../portfolio-wave2.env` and `chmod 600 ../portfolio-wave2.env`; replace all placeholder credentials before starting. If it already exists, preserve it and follow the [env checklist](docs/guides/local-a-to-z.md#2-siapkan-env-lokal). Use the local development commands above.

The API health route at `/api/health` runs a minimal query and returns only a generic status. It never returns credentials or database errors. Apply the same migration to the isolated test database with `bun --env-file=../portfolio-wave2.env run db:migrate:test`. Stop the local container with `bun --env-file=../portfolio-wave2.env run db:down`; its named volume remains for the next run.

Generate future migration files after changing `src/database/schema.ts` with `bun --env-file=../portfolio-wave2.env run db:generate`. Review the SQL in `drizzle/` and apply it with `db:migrate`; do not use schema push as the migration workflow.

## Owner authentication

Better Auth uses email/password with public signup disabled. The application only authorizes the user ID in `OWNER_USER_ID`; email is not an authorization rule. Create the first local development owner with `bun --env-file=../portfolio-wave2.env run auth:provision-owner`. The command accepts only PostgreSQL on loopback (`localhost`, `127.0.0.1`, or `::1`), port `5432`, and database `andri_dev`. The password is entered through a hidden terminal prompt and is never accepted as a command argument. The script uses Better Auth's signup API for password hashing and prints the resulting user ID so it can be set in the external local environment file. It does not create another account when a user already exists.

If the local owner forgets the password, run `bun --env-file=../portfolio-wave2.env run auth:recover-owner`. Keep `OWNER_USER_ID` set in the external environment file. The script applies the same loopback/port/database checks as provisioning, prompts twice for a new hidden password, and uses Better Auth's configured password hashing. In one database transaction it replaces only that owner's credential password and deletes all of that owner's sessions. Portfolio settings and other records stay in place; public signup remains disabled. The procedure is for the local development database only.

The test runner seeds synthetic accounts only into `andri_test`; those fixed test credentials are not production credentials. It passes the seeded owner ID only to the Playwright app process. Every server route and private operation verifies the session and owner ID on the server.

## Projects and translations

Project drafts live in `project_drafts`; published snapshots live independently in `project_publications`. Saving a draft never changes the public snapshot. Publishing copies both complete translations in one database transaction. Unpublishing hides the snapshots from public queries while retaining them for a later publish. A published slug can change; previous published slugs are reserved and redirect to the current one.

Project detail copy is stored as a bounded Tiptap JSON document. The server validates its node and mark allowlist, and public pages render the validated document as React elements. UI translations are kept in `messages/id.json` and `messages/en.json`; Paraglide compiles generated runtime files into `src/paraglide/` during Vite startup/build and through `bun run i18n:compile` (the generated directory is ignored by Git).

The project schema has one migration per project feature. Migration `0003` drops and restores the default while converting the initial sort-order column to integer with an explicit cast; `0004` replaces Drizzle Kit's generated single-column project key with the required `(project_id, locale)` key, because the generator leaves a manual placeholder for this primary-key change. Migration `0005` makes draft slug uniqueness partial so multiple unfinished drafts can keep an empty slug.

Public routes are `/id/projects`, `/en/projects`, `/id/projects/:slug`, and `/en/projects/:slug`. Create and save both language drafts in the admin editor, use the private preview links, then publish once both translations contain the required fields. Current slug changes reserve previous published slugs and redirect them to the new slug; see `src/modules/projects/server/projects.server.ts`.

## Checks

```bash
bun run typecheck
bun run lint
bun run build
```

## Formatting

Prettier formats application source, configuration, tests, and Markdown using `.prettierrc.json`; it keeps the repository's single quotes, no semicolons, and 100-column width. The checked-in Better Auth schema is treated as reviewed TypeScript source and formatted. Drizzle migration SQL, snapshots, and journal files stay in Drizzle Kit's generated format. The TanStack route tree stays generator-owned and is excluded from formatting checks.

# Andri Wahyudi portfolio

TanStack Start portfolio using React, TypeScript, Tailwind CSS, custom CSS, and Bun. The project workflow supports private bilingual drafts, preview, publishing snapshots, and localized public project pages.

Panduan manual lengkap: [CONTEXT-MAP.md](CONTEXT-MAP.md) → [setup lokal A–Z](docs/guides/local-a-to-z.md) → [cara kerja harian](docs/guides/workflow.md) → [development FE/BE](docs/guides/development.md) → [testing](docs/guides/testing.md). [Library](docs/guides/libraries.md) dan [semua folder/config](docs/guides/folders-and-config.md) melengkapi peta tersebut.

## Quick start lokal

File env aktif berada di `.env.local` pada root repo. Di checkout Andri ini, salin konfigurasi lama dari folder induk **sekali saja**, hanya jika `.env.local` belum ada:

```bash
if [ ! -e .env.local ]; then
  (umask 077; set -C; cat ../portfolio-wave2.env > .env.local)
fi
chmod 600 .env.local
```

Pada mesin baru, gunakan template aman:

```bash
umask 077
cp .env.example .env.local
chmod 600 .env.local
```

Isi placeholder melalui editor lokal. Jangan menimpa env yang sudah ada atau mencetak nilainya. Dari root repo jalankan:

```bash
bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun run db:migrate:test
bun run dev --host 127.0.0.1
```

Jika database `andri_dev` belum memiliki akun owner, jalankan `bun run auth:provision-owner`, lalu simpan ID yang ditampilkan ke `OWNER_USER_ID` di `.env.local`. Buka http://127.0.0.1:3000. Panduan [setup lokal A–Z](docs/guides/local-a-to-z.md) menjelaskan setiap langkah.

## Requirements

- Bun 1.4.4 (current `bun.lock` format version 2)
- Node.js 22 or newer, as required by the local tooling

## Local development

Jalankan dari root repo setelah `.env.local` disiapkan:

```bash
bun run db:up
bun run db:migrate
bun run dev --host 127.0.0.1
```

Script Bun yang memerlukan env memuat `.env.local` secara eksplisit; perintah Docker memakai file yang sama lewat `--env-file .env.local`. Aplikasi berjalan di http://127.0.0.1:3000. Route files live in `src/routes`; TanStack Router generates `src/routeTree.gen.ts` during development/build.

## Local PostgreSQL

The local Docker Compose stack runs PostgreSQL 17 on `127.0.0.1:5432` with separate `andri_dev` and `andri_test` databases. Drizzle uses `pg` (node-postgres), the Node-compatible PostgreSQL driver, and keeps its connection in the server-only `src/database/db.server.ts` module.

Keep credentials in the ignored `.env.local` file at the repository root; its PostgreSQL password must match both database URLs.

`.env.local` is ignored by Git and must have mode `0600`. For this machine's one-time migration, the prior env file is only a copy source; the external file is retained as a backup and is no longer read by runtime commands. On a new machine, copy `.env.example` to `.env.local`, replace every placeholder locally, and set the required file permission before starting. Follow the [env checklist](docs/guides/local-a-to-z.md#2-siapkan-env-lokal).

The API health route at `/api/health` runs a minimal query and returns only a generic status. It never returns credentials or database errors. `bun run db:migrate:test` applies the schema to isolated `andri_test`. Stop the local container with `bun run db:down`; its named `postgres_data` volume remains for the next run.

Generate future migration files after changing `src/database/schema.ts` with `bun run db:generate`. Review the SQL in `drizzle/` and apply it with `db:migrate`; do not use schema push as the migration workflow.

## Owner authentication

Better Auth uses email/password with public signup disabled. The application only authorizes the user ID in `OWNER_USER_ID`; email is not an authorization rule. Create the first local development owner with `bun run auth:provision-owner`. The command accepts only PostgreSQL on loopback (`localhost`, `127.0.0.1`, or `::1`), port `5432`, and database `andri_dev`. The password is entered through a hidden terminal prompt and is never accepted as a command argument. The script uses Better Auth's signup API for password hashing and prints the resulting user ID so it can be set in `.env.local`. It does not create another account when a user already exists.

If the local owner forgets the password, run `bun run auth:recover-owner`. Keep `OWNER_USER_ID` set in `.env.local`. The script applies the same loopback/port/database checks as provisioning, prompts twice for a new hidden password, and uses Better Auth's configured password hashing. In one database transaction it replaces only that owner's credential password and deletes all of that owner's sessions. Portfolio settings and other records stay in place; public signup remains disabled. The procedure is for the local development database only.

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

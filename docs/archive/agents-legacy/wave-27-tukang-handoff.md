# Wave 27 Tukang Handoff — Pre-motion hygiene

Tanggal: 8 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `2d67175` · HEAD saat pengerjaan: `8e1d9f8` (dokumentasi pre-motion; tidak menyentuh source Wave 27)

## Cakupan

- `.claude/` di-ignore Prettier sehingga `bun run check` exit 0 tanpa memformat settings lokal.
- Zod 4: `z.string().email().max(254)` → `z.email().max(254)`; tidak ada `z.string().url()` deprecated lain.
- Komponen dipecah satu komponen per file tanpa perubahan markup/props/className.
- `featured`/`publishedFeatured` dihapus dari DB, API, server, admin, tipe, messages, dan tes.
- Dependency patch/minor diperbarui; major ESLint/TypeScript/@types-node/@inquirer tidak disentuh.
- Tidak ada perubahan konten CMS/personal, copy, desain, atau perilaku publik.

## Komponen

| File baru                       | Isi                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `public-identity-badge.tsx`     | `PublicIdentityBadge`; `public-identity-map.tsx` kini hanya map + komposisi.                |
| `project-field-errors.tsx`      | `ProjectFieldErrors` + `hasProjectFieldError`; `project-translation-field.tsx` hanya field. |
| `profile-employment-fields.tsx` | `ProfileEmploymentFields`.                                                                  |
| `profile-contact-fields.tsx`    | `ProfileContactFields`.                                                                     |
| `profile-field-errors.tsx`      | `FieldErrors` + `getFieldErrorMessage`.                                                     |
| `profile-text-input.tsx`        | `ProfileTextInput`.                                                                         |
| `profile-lines-input.tsx`       | `ProfileLinesInput`.                                                                        |

File lama `profile-fields.tsx`, `profile-details-fields.tsx` dihapus. Semua impor diperbarui. Helper privat single-use tetap: `ContactIcon`, `LetsTalkPill`, `ProjectNode`.

## Migrasi dan featured

- Migrasi `drizzle/0015_melodic_spiral.sql` + snapshot/journal: drop `projects.featured` dan `projects.published_featured`.
- Schema DB, `projects/schemas.ts`, create/update/save/publish/list/get, `HomeProject`, admin types/requests/editor, `admin_featured`, dan tes/SQL sintetis diperbarui. API create tidak lagi menerima/mengirim `featured`.
- Home tetap memakai `publishedSortOrder`.
- Verifikasi `andri_test`: kolom `featured`/`published_featured` tersisa **0**; migrasi terakhir tercatat.
- `bun run db:migrate:test` dan `bun run db:migrate` (dev) sukses; `bun run db:generate` → no schema changes.

## Dependency

Diperbarui: `@tanstack/react-router` 1.171.0, `@tanstack/react-start` 1.170.1, `@tiptap/react`/`starter-kit` 3.35.2, `better-auth` 1.7.30, `lucide-react` 1.88.0, `shadcn` 4.24.1, `@inlang/paraglide-js` 3.5.0, `@vitejs/plugin-react` 6.3.1, `prettier` 3.10.2. `bun.lock` diperbarui. ESLint 9, TypeScript 6, `@types/node` 22, dan `@inquirer/prompts` 8 tidak berubah.

## Pemeriksaan

| Perintah                            | Hasil aktual                            |
| ----------------------------------- | --------------------------------------- |
| `bunx eslint . --max-warnings=0`    | LULUS · exit 0                          |
| `bun run typecheck`                 | LULUS · exit 0                          |
| `bun run build`                     | LULUS · exit 0                          |
| `bun run check`                     | **LULUS · exit 0**                      |
| `bun run test:api` penuh — run 1    | **LULUS 43/43** · exit 0 · 3,1 menit    |
| `bun run test:api` penuh — run 2    | **LULUS 43/43** · exit 0 · 3,1 menit    |
| `bun run test:api` penuh — run 3    | **LULUS 43/43** · exit 0 · 3,1 menit    |
| Isolated Home — run 1/2/3           | LULUS 1/1 ×3 · 20,9 / 21,0 / 20,9 detik |
| `bun run db:migrate:test`           | LULUS · exit 0                          |
| `bun run db:migrate` (dev)          | LULUS · exit 0                          |
| `bun run db:generate`               | LULUS · no schema changes               |
| `bunx prettier --check` file diubah | LULUS · exit 0                          |
| `./scripts/rtk git diff --check`    | LULUS · exit 0                          |

Tidak ada retry atau pelemahan assertion. `featured` hanya tersisa sebagai teks assertion di `tests/api/wave-27.spec.ts` yang memeriksa toggle tersebut sudah tidak ada.

## Screenshot

- `.tools/state/wave-27/admin-project-light-1440.png`, `admin-project-dark-390.png`, `admin-profile-light-1440.png`, `admin-profile-dark-390.png` — tidak ada toggle “Tandai sebagai pilihan”/“Feature this project” dan tidak ada `#project-featured`.
- `public-home-{light,dark}-{1440,390}.png` dan `public-projects-{light,dark}-{1440,390}.png` — halaman publik tetap; tidak ada perubahan markup/className publik pada wave ini.

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 27.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite`; perubahan terdiri dari `.prettierignore`, `bun.lock`, `package.json`, migrasi 0015 + snapshot/journal, schema/server/API/admin/tipe/messages, split komponen (tujuh file baru, dua file lama dihapus), tes yang disesuaikan, `tests/api/wave-27.spec.ts`, serta handoff ini.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 27.

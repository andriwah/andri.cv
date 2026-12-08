# Audit Wave 27 — Pre-motion hygiene

Tanggal: 8 Desember 2026. Baseline `2d67175`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti

- **Prettier/check bersih:** `.claude/` masuk `.prettierignore`; `bun run check` exit 0 tanpa memformat settings lokal.
- **Zod 4:** `profile/schemas.ts` memakai `z.email().max(254)`; tidak ada `.email()` deprecated tersisa.
- **Komponen:** `public-identity-badge.tsx`, `project-field-errors.tsx`, `profile-employment-fields.tsx`, `profile-contact-fields.tsx`, `profile-field-errors.tsx`, `profile-text-input.tsx`, dan `profile-lines-input.tsx` dibuat; `profile-fields.tsx`/`profile-details-fields.tsx` dihapus; impor diperbarui. Helper privat single-use (`ContactIcon`, `LetsTalkPill`, `ProjectNode`) tetap dengan alasan. Tidak ada perubahan markup/props/className.
- **`featured` dihapus:** migrasi `0015_melodic_spiral.sql` drop `projects.featured`/`published_featured`; kolom tidak ada di `andri_dev` dan `andri_test`. Schema, API create/update, server, `HomeProject`, admin types/requests/editor, `admin_featured`, dan SQL/tes sintetis bersih; teks `featured` hanya tersisa di tes Wave 27 yang memastikan toggle hilang.
- **Dependency patch/minor:** TanStack Router 1.171.0, Start 1.170.1, Tiptap 3.35.2, Better Auth 1.7.30, Lucide 1.88.0, shadcn 4.24.1, Paraglide 3.5.0, plugin-react 6.3.1, Prettier 3.10.2; `bun.lock` diperbarui. Major ESLint 10/TypeScript 7/`@types/node` 26/Inquirer 9 tidak disentuh.
- **Screenshot:** admin project/profile tidak lagi menampilkan toggle “Tandai sebagai pilihan”/“Feature this project”; public Home/Projects tetap sama.
- **Dokumentasi:** inventaris, README, CONTEXT-MAP, indeks, master plan, arsitektur, brief/guide yang terdampak diperbarui untuk menghapus `featured`, menaikkan test count menjadi 43, dan menandai Wave 27 selesai.

## Gate aktual

| Perintah                         | Hasil aktual                            |
| -------------------------------- | --------------------------------------- |
| `bunx eslint . --max-warnings=0` | **Lulus, 0 warning**, exit 0            |
| `bun run check`                  | **Lulus**, exit 0                       |
| `bun run typecheck`              | Lulus, exit 0                           |
| `bun run build`                  | Lulus, exit 0                           |
| `bun run test:api` penuh — run 1 | **Lulus 43/43**, exit 0 (3,1 menit)     |
| `bun run test:api` penuh — run 2 | **Lulus 43/43**, exit 0 (3,1 menit)     |
| `bun run test:api` penuh — run 3 | **Lulus 43/43**, exit 0 (3,1 menit)     |
| Isolated Home — run 1/2/3        | Lulus 1/1 ×3 (21,5 / 20,5 / 20,8 detik) |
| `bun run db:migrate:test`        | Lulus, exit 0                           |
| `bun run db:migrate` (dev)       | Lulus, exit 0; kolom featured = 0       |
| `bun run db:generate`            | No schema changes                       |
| `./scripts/rtk git diff --check` | Lulus, exit 0                           |

## Catatan non-blocking

- Patch/minor baru muncul setelah handoff dibuat: `lucide-react` 1.89.0, `vite` 8.4.2, `@inquirer/prompts` 8.8.2. Ini bukan regresi Wave 27; masukkan ke dependency maintenance berikutnya.
- Major ESLint 10/TypeScript 7/`@types/node` 26/Inquirer 9 tetap trial terpisah. `@types/node` 22 mengikuti runtime Node 22.
- Enam SVG sumber lama tetap tidak ada; `indonesia-map.svg`, favicon, fonts tetap.

## Keputusan

Wave 27 **LULUS**. Semua temuan pre-motion yang ditargetkan tertutup: linter/Prettier bersih, Zod terbaru, komponen sesuai aturan, `featured` mati dihapus, dependency patch/minor diperbarui, dokumentasi sinkron. Mandor dapat membuat commit lokal source + migrasi + tes + dokumen. Tidak ada push atau deployment.

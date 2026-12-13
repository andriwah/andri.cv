# Wave 27 — Pre-motion hygiene: deprecation, komponen, data mati, dependency

Status: **siap dikerjakan coder/tukang**, 8 Desember 2026. Baseline `2d67175`. Ini wave kode terakhir sebelum motion. Dokumentasi sudah disinkronkan mandor; jangan mengubah konten CMS/personal.

## Scope

1. **Prettier/check bersih:** tambahkan `.claude/` ke `.prettierignore`; `bun run check` harus exit 0. Jangan memformat `.claude/settings.local.json` sebagai solusi.
2. **Sintaks deprecated Zod:** `src/modules/profile/schemas.ts` ganti `z.string().email().max(254)` menjadi `z.email().max(254)` di union string kosong. Cari deprecated API lain setelah perubahan; `.validator` TanStack bukan deprecated pada versi sekarang.
3. **Split komponen yang melanggar aturan:**
   - `public-identity-map.tsx` → `public-identity-badge.tsx` (badge) + map (komposisi).
   - `project-translation-field.tsx` → `project-field-errors.tsx` (FieldErrors) + translation field; hapus alias `ProjectFieldErrors` atau ekspor dari file baru; update `project-admin-editor.tsx`.
   - `profile-details-fields.tsx` → `profile-employment-fields.tsx` + `profile-contact-fields.tsx`; update `profile-admin-form.tsx`.
   - `profile-fields.tsx` → `profile-field-errors.tsx` + `profile-text-input.tsx` + `profile-lines-input.tsx`; update semua impor di komponen admin yang memakainya; hapus file lama setelah tidak ada impor.
   - Pertahankan helper privat single-use yang kecil: `ContactIcon`, `LetsTalkPill`, `ProjectNode`; beri alasan di handoff bila tetap.
   - Tidak ada perubahan markup, className, props, atau perilaku; refactor murni.
4. **Hapus field `featured` yang sudah mati:**
   - Migrasi Drizzle baru: drop `featured` dan `published_featured` dari `projects`; snapshot/journal.
   - Hapus dari `src/database/schema.ts`; `projects/schemas.ts` (`projectDraftFormSchema`, `createProjectSchema`, `updateProjectSchema`), server create/save/publish/list/get, `HomeProject`, admin types/requests/editor toggle, message `admin_featured`, dan semua tes/SQL sintetis yang menyebut featured.
   - API create tidak lagi menerima/mengirim `featured`; Home tetap memakai `publishedSortOrder` (Wave 23).
   - Drop kolom hanya setelah memastikan tidak ada kode yang membacanya.
5. **Update patch/minor aman** (bukan major): `@tanstack/react-router` 1.171.0, `@tanstack/react-start` 1.170.1, `@tiptap/react` & `@tiptap/starter-kit` 3.35.2, `better-auth` 1.7.30, `lucide-react` 1.88.0, `shadcn` 4.24.1, `@inlang/paraglide-js` 3.5.0, `@vitejs/plugin-react` 6.3.1, `prettier` 3.10.2. Jalankan `bun update` untuk paket tersebut dan perbarui `bun.lock`. **Jangan** upgrade major ESLint 10/TypeScript 7/`@types/node` 26/`@inquirer/prompts` 9 pada wave ini; itu compatibility trial terpisah.
6. **Verifikasi dan handoff:** lint dengan `--max-warnings=0`, typecheck, build, suite penuh 3×, isolated Home 3×, Prettier/check, `git diff --check`, `db:migrate:test`, `db:migrate` dev, `db:generate` (harus no changes). Screenshot admin proyek/profil untuk memastikan toggle featured hilang tanpa regresi visual; screenshot halaman publik tidak berubah.

## Batas

- Jangan mengubah schema konten profil (`content` JSON), copy, desain, Section, atau perilaku publik selain menghapus `featured` yang sudah tidak dipakai.
- Jangan menambah dependency animasi/GSAP; skill GSAP hanya dokumentasi.
- Jangan menyentuh `.claude/settings.local.json`; hanya ignore Prettier.
- Jangan mengubah dokumen selain `docs/agents/wave-27-tukang-handoff.md`.
- Tidak ada commit/push/deploy dari tukang.

## Kriteria penerimaan

- `bun run check` exit 0; `eslint --max-warnings=0` bersih; typecheck/build lulus.
- Tidak ada `z.string().email()`; Zod 4 API terbaru.
- File komponen yang disebut sudah terpisah satu komponen per file; tidak ada impor lama/yatim; UI tidak berubah.
- `featured` hilang dari DB/API/admin/tes; migrasi dev/test berhasil; Home tetap mengikuti urutan CMS.
- Patch/minor dependency terpasang; build/suite tetap lulus; tidak ada major upgrade.
- Suite penuh **3×** dan isolated Home **3×** hijau; tidak ada retry/pelemahan assertion.
- Handoff mencatat file, hasil gate, migrasi, screenshot admin, dan status Git.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 27 pada branch codex/portfolio-rewrite (baseline commit 2d67175; Wave 26 lulus). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/coding-standards.md, docs/agents/pre-motion-audit-2026-12-08.md, docs/agents/project-inventory.md, dan docs/agents/wave-27-handoff.md. Periksa HEAD/status/diff; jangan menyentuh konten CMS/personal, copy, desain, atau file di luar scope.

Tooling: gunakan ./scripts/rtk untuk command yang didukung, batch command, dan baca/tulis file dengan tool file (bukan cat/sed). Ikuti named arrow function, tipe konkret, tanpa any manual, dan pemisahan modul.

1. Tambah `.claude/` ke `.prettierignore`; pastikan `bun run check` exit 0 tanpa memformat settings lokal.
2. Ganti `z.string().email().max(254)` di profile/schemas.ts dengan `z.email().max(254)`; cari deprecated API lain yang relevan.
3. Split komponen sesuai wave-27: public-identity-badge.tsx, project-field-errors.tsx, profile-employment-fields.tsx + profile-contact-fields.tsx, profile-field-errors.tsx + profile-text-input.tsx + profile-lines-input.tsx. Update semua impor; hapus file lama; jangan ubah markup/props/className.
4. Hapus `featured`/`publishedFeatured`: migrasi drop kolom, schema DB, project schemas/create/update/server/list/get, HomeProject, admin types/requests/editor toggle, message admin_featured, dan tes/SQL sintetis. Home tetap memakai publishedSortOrder.
5. Update patch/minor: @tanstack/react-router 1.171.0, @tanstack/react-start 1.170.1, @tiptap/react & starter-kit 3.35.2, better-auth 1.7.30, lucide-react 1.88.0, shadcn 4.24.1, @inlang/paraglide-js 3.5.0, @vitejs/plugin-react 6.3.1, prettier 3.10.2. Jangan upgrade major ESLint 10/TypeScript 7/@types/node 26/@inquirer 9.
6. Jalankan bunx eslint . --max-warnings=0, bun run typecheck, bun run build, bun run check, bun run test:api penuh TIGA KALI, isolated Home TIGA KALI, bun run db:migrate:test, bun run db:migrate (dev), bun run db:generate (no changes), git diff --check. Screenshot admin proyek/profil untuk memastikan toggle featured hilang; screenshot publik tidak berubah.
7. Tulis docs/agents/wave-27-tukang-handoff.md sesuai template dengan file, migrasi, hasil gate, screenshot, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

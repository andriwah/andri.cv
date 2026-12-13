# Audit pre-motion — 8 Desember 2026

Baseline `2d67175`, branch `codex/portfolio-rewrite`. Audit ini dilakukan sebelum motion/animasi. Dokumen inventaris lengkap ada di [project-inventory.md](./project-inventory.md).

> **Status: ditutup oleh Wave 27 LULUS.** `.claude` di-ignore Prettier, Zod memakai `z.email()`, komponen sudah dipisah, `featured` dihapus + migrasi `0015`, dependency patch/minor diperbarui, dan suite final **43/43 ×3** + isolated Home 3×. Lihat [audit Wave 27](./wave-27-audit.md). Catatan di bawah adalah temuan historis saat audit.

## Ringkasan gate

| Pemeriksaan                         | Hasil aktual                                                   |
| ----------------------------------- | -------------------------------------------------------------- |
| `bunx eslint . --max-warnings=0`    | **Bersih**, exit 0, tanpa warning                              |
| `bun run typecheck`                 | Lulus, exit 0                                                  |
| `bun run build`                     | Lulus, exit 0                                                  |
| `bunx prettier --check .`           | **Gagal** hanya karena `.claude/settings.local.json` untracked |
| `bun run test:api` (full, terakhir) | **42/42 lulus 3×**; isolated Home 1/1 3×                       |
| `bun run db:generate`               | No schema changes                                              |
| `bun run check`                     | Sama dengan Prettier: hanya `.claude/settings.local.json`      |
| Manual `any` di kode aplikasi       | Tidak ada; hanya generated Paraglide/routeTree                 |
| Function declaration di kode app    | Tidak ada; generated files saja                                |

## Temuan dan tindakan

### [P2] `bun run check` gagal karena file tooling lokal

`.claude/settings.local.json` (hook lokal, untracked, diabaikan Git global) tidak di-ignore Prettier. Ini satu-satunya penyebab gate `check` gagal. **Tindakan Wave 27:** tambahkan `.claude/` ke `.prettierignore`; jangan memformat file tooling lokal sebagai solusi.

### [P2] Sintaks Zod deprecated

`src/modules/profile/schemas.ts:210` masih memakai `z.string().email().max(254)`. Zod 4 menyediakan `z.email()`. **Tindakan Wave 27:** ganti dengan `z.email().max(254)` (dalam union string kosong), jalankan typecheck/tests. Tidak ada `.url()` deprecated lain di app.

### [P2] `featured` proyek sudah tidak dipakai tetapi masih ada di DB/API/admin

Setelah Wave 23, Home memakai `publishedSortOrder`; `featured`/`publishedFeatured` tidak lagi mengubah urutan/pemilihan. Field masih ada di schema DB, API create/update, form admin, tipe HomeProject, dan tes. Ini data/perilaku mati yang membingungkan. **Tindakan Wave 27:** hapus dua kolom lewat migrasi, hapus field dari schema/API/server/admin/types/messages/tests, dan sesuaikan SQL tes. Tidak ada perubahan konten pengguna yang bermakna.

### [P2] Beberapa file komponen belum mengikuti aturan pemisahan

Aturan: file induk hanya memuat induk/komposisi; komponen anak dengan tanggung jawab sendiri dipisah; helper privat kecil boleh tetap.

- **Wajib dipisah:** `public-identity-map.tsx` (map + badge diekspor), `project-translation-field.tsx` (field + `FieldErrors` yang di-re-export sebagai `ProjectFieldErrors`), `profile-details-fields.tsx` (dua field group diekspor), dan `profile-fields.tsx` (FieldErrors + dua input primitif diekspor).
- **Boleh tetap dengan alasan:** `public-navigation.tsx` (`LetsTalkPill` helper kecil), `public-profile-contact.tsx` (`ContactIcon`), `project-content.tsx` (`ProjectNode` recursive renderer) — single-use, kecil, dan hanya bermakna di induk.
- **Tindakan Wave 27:** split menjadi `public-identity-badge.tsx`, `project-field-errors.tsx`, `profile-employment-fields.tsx` + `profile-contact-fields.tsx`, `profile-field-errors.tsx` + `profile-text-input.tsx` + `profile-lines-input.tsx`; perbarui impor; tidak ada perubahan perilaku.

### [P3] Dependency tertinggal dari patch/minor terbaru

`bun outdated` menemukan update aman: `@tanstack/react-router` 1.171.0, `@tanstack/react-start` 1.170.1, `@tiptap/*` 3.35.2, `better-auth` 1.7.30, `lucide-react` 1.88.0, `shadcn` 4.24.1, `@inlang/paraglide-js` 3.5.0, `@vitejs/plugin-react` 6.3.1, `prettier` 3.10.2.

Major tersedia tetapi **tidak** dijadikan bagian Wave 27: ESLint 10, TypeScript 7, `@types/node` 26, `@inquirer/prompts` 9. `@types/node` 22 mengikuti runtime Node 22; ESLint 10/TypeScript 7 memerlukan compatibility trial terpisah karena dapat memengaruhi `@tanstack/eslint-config`, generator, dan type behavior. **Tindakan:** update patch/minor di Wave 27; major dibahas pada wave dependency terpisah bila Andri menginginkan.

### [P2] Dokumentasi utama basi

- `README.md` hanya menyebut profil/proyek, belum halaman Jurnal/404, CMS tech stack/experience/contact buttons/map/logo, link proyek, dan fallback.
- `CONTEXT-MAP.md` masih menyebut `/about`, tanggal 5 Des, dan peta route lama.
- `docs/agents/README.md` indeks berhenti di Wave 11.
- `portfolio-master-plan.md` snapshot berhenti di Wave 11.
- `portfolio-architecture.md` masih menyebut pendidikan/current stack dan struktur target, bukan keadaan implementasi.
- `portfolio-content-brief.md`/`portfolio-design-brief.md` memuat keputusan lama (education/stack/layout) yang sebagian sudah digantikan.
- `docs/guides/testing.md` menyatakan wrapper `test:api` tidak meneruskan argumen; kenyataannya sekarang meneruskan `-g`/file, dan count tes sudah 42.

**Tindakan:** dokumentasi diperbarui oleh mandor pada audit ini (bukan wave kode).

### [P3] Catatan aset dan status lain

- Enam SVG sumber yang dulu untracked sudah tidak ada; konsisten dengan permintaan hapus dummy image. `indonesia-map.svg`, favicon, fonts tetap.
- `.validator` pada `createServerFn` bukan deprecated pada versi TanStack saat ini; tidak ada perubahan.
- Jurnal belum punya model konten; hanya empty state.
- Motion belum ada; skill GSAP resmi sudah terpasang di `.agents/skills/gsap-*`, dependency GSAP belum ditambahkan.

## Rencana

1. **Wave 27 — pre-motion hygiene:** `.prettierignore`, Zod deprecation, split komponen, hapus `featured` + migrasi, update patch/minor, verify gates 3× + isolated.
2. **Dokumentasi:** disinkronkan sekarang (inventaris, README, CONTEXT-MAP, indeks, rencana induk, arsitektur, status brief/guide).
3. **Motion:** setelah Wave 27 lulus, pakai skill GSAP untuk motion brief/wave; dependency GSAP hanya ditambah setelah motion disetujui.
4. **Major dependency trial (opsional):** ESLint 10/TypeScript 7/@types-node/Inquirer di wave terpisah, bukan blocker motion.

## Keputusan

Tidak ada blocker fungsional; ESLint/typecheck/build/suite bersih. Wave 27 diperlukan sebelum motion untuk menutup deprecation, file komponen, data mati `featured`, gate Prettier, dependency patch/minor, dan memastikan dokumentasi tidak menyesatkan.

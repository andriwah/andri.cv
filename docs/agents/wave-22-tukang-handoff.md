# Wave 22 Tukang Handoff — CMS Hero, logo, peta, About, dan pembersihan profil

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `aef53a5` · HEAD saat pengerjaan: `963137c` (commit rencana CMS dan handoff Wave 22; tidak menyentuh source Wave 22)

## Cakupan

- Logo header/footer memakai CMS; fallback teks `Lorem Ipsum`, termasuk saat mode gambar tidak punya media.
- Hero memakai `homeDisplayTitle`, `headline`, `intro`, `publicIdentity`, `publicCountry`, dan `countryFlagCode` dengan fallback Lorem / flag `ID`.
- Peta menjadi media CMS (`home_map_media_id`, kind `home_image`) dengan default `/indonesia-map.svg`.
- Dua gambar hero memakai media CMS; tanpa media/gagal tampil wireframe `NoImagePlaceholder`, bukan dummy WebP.
- About berjudul `Tentang Saya`/`About Me`; deskripsi memakai `contribution`/`intro` dengan fallback Lorem.
- `education`, `stack`, dan `fullStackSince` dihapus dari schema, admin, API, tes, messages, dan data JSON lama lewat migrasi.
- `dummy-image-grid-4.webp` dan `dummy-image-grid-8.webp` dihapus; `indonesia-map.svg` dan enam SVG untracked dipertahankan.
- Projects, Tech Stack, Experience, Contact, footer signature, dan halaman lain tidak diubah di luar konsekuensi fallback/logo.

## Migrasi dan schema

| File                                           | Perubahan                                                                                                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `drizzle/0013_big_phalanx.sql`                 | Tambah `home_map_media_id` + FK di `profile_drafts`/`profile_publications`; strip `education`, `stack`, `fullStackSince` dari JSON kedua tabel. |
| `drizzle/meta/0013_snapshot.json` & `_journal` | Metadata Drizzle untuk migrasi 0013.                                                                                                            |
| `src/database/schema.ts`                       | Kolom `homeMapMediaId` (FK `media_assets`, restrict) pada dua tabel profil.                                                                     |

Bukti migrasi pada `andri_test`:

- `bun run db:migrate:test` → `migrations applied successfully` (dijalankan dua kali; aman/idempoten).
- `bun run db:generate` → `No schema changes, nothing to migrate`.
- Verifikasi query: kolom `profile_drafts.home_map_media_id` dan `profile_publications.home_map_media_id` ada; dua FK `*_home_map_media_id_media_assets_id_fk` ada; `legacy_keys=0` pada kedua tabel.
- Probe SQL pada temp table: `{"education":[],"stack":["x"],"fullStackSince":"2020","keep":1}` → `{"keep": 1}`.

## Perubahan aplikasi

| Area            | File / perubahan                                                                                                                                                                                                                                                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema & server | `src/modules/profile/schemas.ts` (hapus tiga field, tambah `homeMapMediaId`, fallback default), `server/profile.server.ts`, `server/public-profile.functions.ts`, `routes/api/admin/profile.ts`, `routes/api/admin/profile/preview.ts`, `routes/admin.profile_.preview.tsx` — map dibawa pada save/publish/read/preview.                                         |
| Media           | `src/modules/media/server/media.server.ts` — map ikut dicek saat delete (restrict) dan diizinkan diakses publik hanya melalui publication. `scripts/media/cleanup-orphans.ts` tidak diubah karena hanya membandingkan baris `media_assets` dengan file filesystem, bukan daftar referensi profil.                                                                |
| Admin           | `profile-home-fields.tsx` — MediaPicker `home_image` “Peta Indonesia”; `profile-fields.tsx` menerima placeholder; input hero memakai placeholder Lorem; `profile-details-fields.tsx` — Education/stack/fullStack dihapus, komponen contact dipertahankan sebagai `ProfileContactFields`; `profile-admin-form.tsx` disesuaikan.                                   |
| Public          | `public-logo.tsx` fallback `m.lorem_short`; `public-identity-map.tsx` fallback badge/flag + map media; `public-profile.tsx` fallback hero/About, `NoImagePlaceholder`, teruskan map; `src/components/no-image-placeholder.tsx` baru; `public-identity-map.tsx` menambah `data-testid="home-map"` untuk tes.                                                      |
| Messages        | `about_heading` → Tentang Saya/About Me; tambah `lorem_short`, `lorem_long`, `no_image_label`, `profile_map_heading`, `profile_contact_heading`; hapus key education/stack/fullStack yang tidak terpakai. Paritas **230/230**.                                                                                                                                   |
| Aset            | Hapus `public/dummy-image-grid-4.webp` dan `-8.webp`; `indonesia-map.svg` tetap; enam SVG untracked tidak disentuh.                                                                                                                                                                                                                                              |
| Tes             | `tests/fixtures/profile-state.ts` membawa `home_map_media_id`; `profile.spec.ts` fixture/flow dibersihkan, matriks memeriksa fallback/map/no-image/About dan membuat screenshot; tes baru memeriksa default map, map terbit, kebocoran draft, dan preview; `media/seo/wave-10/wave-11/wave-12/project-order-delete` disesuaikan dengan schema dan fallback baru. |

## Bukti kriteria

| Kriteria                         | Bukti yang dapat diperiksa                                                                                                                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logo CMS + fallback Lorem        | Matriks meng-assert logo header dan footer ber-accessible name `Lorem Ipsum` pada state kosong dan terbit; mode gambar tanpa media jatuh ke teks.                                                                          |
| Hero CMS + fallback              | `#home-title` `Lorem Ipsum`; state kosong memakai badge/role/intro Lorem; state terbit memakai headline/role/employer/period sintetis; badge terbit `Software Engineer · Indonesia`.                                       |
| Peta CMS/default                 | `[data-testid="home-map"]` = `/indonesia-map.svg` saat kosong dan `/api/media/<id>` saat terbit; tes khusus memastikan draft map baru tidak menggantikan map terbit dan preview menampilkan `/api/admin/media/<draft-id>`. |
| Hero tanpa media                 | Dua `[data-testid="no-image-placeholder"]` dengan label `Tanpa gambar`/`No image` pada kedua state; tidak ada referensi dummy WebP.                                                                                        |
| About                            | `#about-title` persis `Tentang Saya`/`About Me`; fallback lead/intro Lorem dan field CMS saat terbit.                                                                                                                      |
| Education/stack/fullStack hilang | Tidak ada referensi di `src`, `messages`, atau `tests`; admin tidak merender field Education/stack/fullStack; migrasi membersihkan JSON lama.                                                                              |
| Admin map                        | MediaPicker “Peta Indonesia” terlihat di `/admin/profile`; save + publish membawa map, dan tes membuktikan isolasi draft/publikasi.                                                                                        |
| Regresi                          | Seluruh assertion Tech Stack/Experience/Contact/footer/auth/SEO/media/project tetap lulus.                                                                                                                                 |

## Pemeriksaan

| Perintah                                      | Hasil aktual                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| `bun run lint`                                | LULUS · exit 0                                                               |
| `bun run typecheck`                           | LULUS · exit 0                                                               |
| `bun run build`                               | LULUS · exit 0                                                               |
| `bun run test:api` (suite penuh)              | **LULUS 37/37** · exit 0 · 2,4 menit                                         |
| `bun run db:migrate:test`                     | LULUS · exit 0 · migrations applied successfully                             |
| `bun run db:generate` (verifikasi)            | LULUS · no schema changes                                                    |
| `bunx prettier --check` pada file yang diubah | LULUS · exit 0 (src, tests, messages, handoff)                               |
| `./scripts/rtk git diff --check`              | LULUS · exit 0                                                               |
| `bun run check`                               | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Screenshot

- `.tools/state/wave-22/header-*` (16), `hero-*` (16), `map-*` (16), `hero-images-*` (16), `about-*` (16) — 1440/390 × ID/EN × light/dark × kosong/terbit.
- Diperiksa langsung: `hero-empty-id-light-1440.png` (judul/badge/role Lorem, peta default, dua wireframe), `map-published-id-light-1440.png` (media map CMS), `about-empty-en-dark-390.png` (About Me + fallback Lorem), `header-published-id-light-1440.png` (logo Lorem Ipsum).

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 22.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 2]`; 32 file `M` (schema/migrasi journal, messages, server/media/routes, komponen admin/public, 8 file tes + fixture), 2 file `D` (`public/dummy-image-grid-{4,8}.webp`), `?? drizzle/0013_big_phalanx.sql`, `?? drizzle/meta/0013_snapshot.json`, `?? src/components/no-image-placeholder.tsx`, `?? docs/agents/wave-22-tukang-handoff.md`, plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 22.

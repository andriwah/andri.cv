# Wave 23 Tukang Handoff — Projects Home dari CMS

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `fe7178b` · HEAD saat pengerjaan: `3c8ea68` (commit rencana/handoff Wave 23; tidak menyentuh source Wave 23)

## Cakupan

- Deskripsi section Projects menjadi `profile.projectsDescription` ID/EN; kosong memakai `lorem_long`.
- Home maksimal 4 kartu sesuai urutan CMS `publishedSortOrder`; `featured` tidak lagi memengaruhi pemilihan/urutan Home (field tetap disimpan untuk kompatibilitas).
- Kartu placeholder menjadi 4 wireframe `No image`, tanpa tautan/aksi; dummy `home-project-01..04.webp` dihapus.
- Website/GitHub disimpan per proyek dengan URL + toggle; tombol hanya dirender bila URL valid dan toggle aktif. Tanpa keduanya, baris aksi tidak ada.
- Halaman detail/indeks Projects hanya menerima data/tipe baru; tidak direstyle.

## Migrasi dan model data

| File                                                | Perubahan                                                                                                                                                |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `drizzle/0014_handy_grandmaster.sql`                | Tambah `draft/published_website_url`, `draft/published_github_url`, `draft/published_show_website`, `draft/published_show_github` (show default `true`). |
| `drizzle/meta/0014_snapshot.json` & `_journal.json` | Metadata Drizzle.                                                                                                                                        |
| `src/database/schema.ts`                            | Delapan kolom baru pada `projects`.                                                                                                                      |

Bukti:

- `bun run db:migrate:test` → migrations applied successfully.
- `bun run db:migrate` (dev, diizinkan prompt) → migrations applied successfully.
- `bun run db:generate` → `No schema changes, nothing to migrate`.
- Query `andri_test`: delapan kolom ada; `draft_show_website`, `draft_show_github`, `published_show_website`, `published_show_github` memiliki default `true`; migrasi terakhir tercatat di `drizzle.__drizzle_migrations`.

## Perubahan aplikasi

| Area              | Perubahan                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema/API proyek | `projects/schemas.ts`: field link/toggle + validasi URL (website https valid, GitHub `https://github.com/...`) di form dan update schema; error link dipetakan ke field `websiteUrl`/`githubUrl`. `projects.server.ts`: save/publish/get/list membawa field; publish menyalin draft ke published.                                                                                           |
| Admin proyek      | `project-admin-types/requests/editor`: form memuat/menyimpan URL + toggle, menampilkan error per field, menambah grup “Tautan” dengan Website/GitHub URL dan checkbox tampil.                                                                                                                                                                                                               |
| Public Home       | `home-projects.ts`: `HomeProject` membawa link/toggle; `selectHomeProjects` = `slice(0, 4)` tanpa featured. `home-project-card.tsx`: `NoImagePlaceholder` untuk cover kosong/gagal dan kartu placeholder; tautan Website/GitHub hanya `<a>` bila URL + toggle (target blank, noreferrer); baris aksi tidak dirender bila tidak ada tautan. `home-projects-section.tsx`: prop `description`. |
| Profil CMS        | `profileDraftSchema`/`emptyProfileDraft` tambah `projectsDescription`; `ProfileHomeFields` menambah input ID/EN dengan placeholder Lorem; `PublicHome` mengirim `profile.projectsDescription[locale]` atau `m.lorem_long`.                                                                                                                                                                  |
| Messages          | Key admin link/toggle + label deskripsi Projects; hapus `home_projects_description` dan `home_project_action_unavailable` yang tidak dipakai. Paritas **237/237**.                                                                                                                                                                                                                          |
| Aset              | Hapus `public/home-project-01.webp` … `04.webp`; tidak ada referensi tersisa.                                                                                                                                                                                                                                                                                                               |

## Bukti kriteria

| Kriteria                | Bukti                                                                                                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deskripsi CMS/fallback  | Matriks profil meng-assert deskripsi sintetis saat terbit dan Lorem saat kosong; screenshot section menampilkan fallback.                                                          |
| Urutan CMS & maksimal 4 | Unit test `selectHomeProjects` mengembalikan 4 item pertama tanpa featured; tes Home 5 proyek menampilkan kartu 1–4 sesuai `publishedSortOrder`; proyek ke-5 hanya di `/projects`. |
| Placeholder tanpa aksi  | Tes empty Home: 4 kartu placeholder, 0 `img`, 4 `no-image-placeholder`, 0 link/button/action bar.                                                                                  |
| Link/toggle             | Seeded project variants: kartu 1 Website+GitHub, kartu 2 Website saja, kartu 3 GitHub toggle off tanpa aksi, kartu 4 keduanya off tanpa baris aksi; href/target/rel di-assert.     |
| Publish vs draft        | Tes API: save valid links (200), URL invalid (400 field `websiteUrl`/`githubUrl`), publish menyalin nilai, perubahan draft berikutnya tidak mengubah publikasi.                    |
| Admin                   | Grup link tampil dengan label Website URL/GitHub URL dan checkbox; editor memuat nilai draft.                                                                                      |
| Halaman Projects        | Daftar proyek tetap menampilkan seluruh proyek terbit (termasuk proyek ke-5).                                                                                                      |
| Tanpa dummy             | Tidak ada `home-project-*.webp` di source/tests; file dihapus.                                                                                                                     |

## Pemeriksaan

| Perintah                                      | Hasil aktual                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| `bun run lint`                                | LULUS · exit 0                                                               |
| `bun run typecheck`                           | LULUS · exit 0                                                               |
| `bun run build`                               | LULUS · exit 0                                                               |
| `bun run test:api` (suite penuh)              | **LULUS 38/38** · exit 0 · 2,4 menit                                         |
| `bun run db:migrate:test`                     | LULUS · exit 0                                                               |
| `bun run db:migrate` (dev)                    | LULUS · exit 0                                                               |
| `bun run db:generate` (verifikasi)            | LULUS · no schema changes                                                    |
| `bunx prettier --check` pada file yang diubah | LULUS · exit 0                                                               |
| `./scripts/rtk git diff --check`              | LULUS · exit 0                                                               |
| `bun run check`                               | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore |

Catatan determinisme: satu run pengukuran layout Home sempat gagal karena posisi scroll saat mengukur gap; pengukuran diganti ke satu `evaluate` DOM dan scroll di-reset per viewport. Dua run suite penuh berikutnya lulus 38/38.

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Screenshot

- `.tools/state/wave-23/projects-empty-*` (16) dan `projects-published-*` (16): 1440/768/390/320 × ID/EN × light/dark.
- Diperiksa langsung: empty 1440 ID light (4 wireframe tanpa aksi), published 1440 ID light (kartu link/toggle variants), published 390 EN dark (kartu tanpa aksi).

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 23.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 4]`; 18 file `M` (schema, messages, server/API, admin/public komponen, tes), 4 file `D` (`public/home-project-01..04.webp`), `?? drizzle/0014_handy_grandmaster.sql`, `?? drizzle/meta/0014_snapshot.json`, `?? docs/agents/wave-23-tukang-handoff.md`, plus 6 SVG untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 23.

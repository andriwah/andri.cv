# Inventaris project portfolio — status 8 Desember 2026

Dokumen ini adalah acuan **keadaan kode saat ini** setelah Wave 27 pre-motion hygiene. Wave/audit lama adalah sejarah; untuk status terbaru gunakan dokumen ini, [rencana induk](./portfolio-master-plan.md), [audit pre-motion](../archive/agents-legacy/pre-motion-audit-2026-12-08.md), dan [audit Wave 27](../archive/agents-legacy/wave-27-audit.md). Detail per halaman dan per field CMS ada di [referensi halaman dan CMS](./pages-cms-reference.md).

- Branch: `codex/portfolio-rewrite`
- Baseline sebelum hygiene Wave 27: `2d67175`; perubahan Wave 27 (lint, split, `featured`, dependency) sudah masuk keadaan kode ini. Hash commit terbaru ada di `git log`.
- Stack: TanStack Start + React 19 + TypeScript, Bun, Tailwind CSS 4, shadcn/ui, Tiptap, PostgreSQL + Drizzle, Better Auth, Paraglide ID/EN, Playwright.
- Tidak ada data personal yang dianggap final tanpa persetujuan Andri; fallback teknis memakai Lorem/wireframe/default map.

## Halaman publik

| URL                                        | Route                           | Isi dan perilaku                                                                                                                                                                                                        | SEO                                          |
| ------------------------------------------ | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `/id`, `/en`                               | `src/routes/index.tsx`          | Hero (display title/headline/intro/badge/peta), dua gambar, `01` About, `02` Projects (maks 4 kartu), `03` Tech Stack, `04` Experience, `05` Contact, footer signature. Section Projects tidak tampil di preview admin. | Metadata, canonical, hreflang, OG, indexable |
| `/id/projects`, `/en/projects`             | `src/routes/projects.index.tsx` | Semua proyek terbit; grid kartu Home, nomor, cover/NoImage, link Website/GitHub, empty state, unavailable state, footer.                                                                                                | Indexable                                    |
| `/id/projects/:slug`, `/en/projects/:slug` | `src/routes/projects.$slug.tsx` | Detail proyek terbit: judul, ringkasan, cover/NoImage, link CMS, body Tiptap, tautan semua proyek, footer. Not-found/unavailable memakai state editorial.                                                               | Metadata/OG article                          |
| `/id/jurnal`, `/en/journal`                | `src/routes/journal.index.tsx`  | Halaman Jurnal; belum ada model konten, hanya empty state editorial, links Home/Projects, footer.                                                                                                                       | `noindex, nofollow`                          |
| Path tidak dikenal / tidak ditemukan       | `src/routes/__root.tsx`         | 404 full-screen terpusat: angka 404, heading/deskripsi, links Home/Projects ber-locale.                                                                                                                                 | `noindex, nofollow`                          |

## Halaman admin (owner-only)

| URL                                          | Route/file                                                  | Fungsi                                                                                                 |
| -------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `/login`                                     | `src/routes/login.tsx`                                      | Login email/password; signup publik ditutup.                                                           |
| `/admin`                                     | `src/routes/admin.tsx`                                      | Dashboard owner.                                                                                       |
| `/admin/profile`                             | `src/routes/admin.profile.tsx`                              | Edit profil: hero, logo, peta, dua gambar, About, Tech Stack, Experience, Contact buttons, kontak, CV. |
| `/admin/profile/preview`                     | `src/routes/admin.profile_.preview.tsx`                     | Preview privat profil ID/EN dengan media draft.                                                        |
| `/admin/projects`                            | `src/routes/admin.projects.index.tsx`                       | Daftar proyek, buat, urutkan, hapus.                                                                   |
| `/admin/projects/new`                        | `src/routes/admin.projects.new.tsx`                         | Buat proyek baru.                                                                                      |
| `/admin/projects/:projectId`                 | `src/routes/admin.projects.$projectId.tsx`                  | Edit draft dua bahasa, cover, link Website/GitHub + toggle, SEO, body, preview, publish/unpublish.     |
| `/admin/projects/:projectId/preview/:locale` | `src/routes/admin.projects.$projectId_.preview.$locale.tsx` | Preview privat proyek per locale.                                                                      |

Semua endpoint admin memeriksa sesi Better Auth dan `OWNER_USER_ID` di server; proteksi route browser bukan satu-satunya kontrol. Admin/preview memakai noindex.

## Endpoint API

| Method & path                                              | Akses  | Fungsi                                             |
| ---------------------------------------------------------- | ------ | -------------------------------------------------- |
| `GET /api/health`                                          | publik | Cek koneksi DB `SELECT 1`; 503 aman saat DB gagal. |
| `ALL /api/auth/*`                                          | publik | Endpoint Better Auth (login/sesi).                 |
| `GET /api/projects/:locale`                                | publik | Daftar proyek terbit + link/toggle.                |
| `GET /api/projects/:locale/:slug`                          | publik | Detail proyek terbit.                              |
| `GET /api/media/:id`                                       | publik | Media yang direferensikan publikasi profil/proyek. |
| `GET/PUT /api/admin/profile`                               | owner  | Baca/simpan draft profil.                          |
| `GET /api/admin/profile/preview`                           | owner  | Preview profil draft.                              |
| `POST /api/admin/profile/publish` / `unpublish`            | owner  | Publikasi/unpublish snapshot profil.               |
| `POST /api/admin/media`, `GET/DELETE /api/admin/media/:id` | owner  | Upload/baca/hapus media privat.                    |
| `POST/GET /api/admin/projects`                             | owner  | Buat/daftar proyek draft.                          |
| `GET/PUT /api/admin/projects/:id`                          | owner  | Baca/simpan draft proyek.                          |
| `POST /api/admin/projects/:id/publish`/`unpublish`         | owner  | Publikasi/unpublish proyek.                        |
| `POST /api/admin/projects/order`                           | owner  | Simpan/terapkan urutan proyek.                     |
| `GET /api/admin/projects/:id/preview/:locale`              | owner  | Preview privat proyek.                             |
| `GET /robots.txt`, `GET /sitemap.xml`                      | publik | Kebijakan crawl dan URL terbit.                    |

## Fitur publik

- **Dua bahasa:** URL ID/EN, UI Paraglide, konten profil/proyek per locale, slug proyek per locale dan riwayat redirect.
- **Tema terang/gelap** dengan persistensi pilihan; SVG peta beradaptasi.
- **Home editorial:** Section Hero, 01 About, 02 Projects, 03 Tech Stack, 04 Experience, 05 Contact, footer signature.
- **Projects:** maksimal 4 di Home mengikuti urutan CMS; halaman `/projects` memuat semua proyek; detail artikel dengan body Tiptap, cover/NoImage, link Website/GitHub.
- **Jurnal:** empty state editorial; tidak ada model konten Jurnal.
- **404:** state terpusat; tidak bocor halaman detail admin.
- **SEO:** metadata, canonical, hreflang, OG, sitemap/robots; noindex untuk admin/preview/Jurnal/404.
- **Media:** cover, CV, logo, dua gambar Home, peta; URL publik hanya untuk aset yang direferensikan publikasi terbit.

## Fitur CMS dan fallback

| Konten             | Field CMS                                                                                     | Default bila kosong                                         |
| ------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Logo header/footer | `logoMode` Teks/Gambar, `logoText`, logo terang/gelap                                         | Teks `Lorem Ipsum`; gambar gagal → teks                     |
| Hero               | `homeDisplayTitle`, `headline`, `intro`, `publicIdentity`, `publicCountry`, `countryFlagCode` | Lorem singkat/paragraf; flag `ID`                           |
| Peta               | `homeMapMediaId` (kind `home_image`)                                                          | `/indonesia-map.svg`                                        |
| Dua gambar Home    | `homeImageOneMediaId`, `homeImageTwoMediaId` + alt ID/EN                                      | Wireframe `No image`                                        |
| About              | `contribution`, `role`, `companyPeriod`, `intro`                                              | Lorem singkat/paragraf                                      |
| Projects deskripsi | `projectsDescription` ID/EN                                                                   | `lorem_long`                                                |
| Tech Stack         | `techStack`: 4 baris (`frontend/backend/architecture/infra`), label ID/EN, item 1–8           | 4 kategori + 5 item Lorem per baris                         |
| Experience         | `experience`: array terurut, periode/peran/perusahaan/deskripsi ID/EN, maks 12                | 3 entri Lorem                                               |
| Contact buttons    | `contactButtons`: label ID/EN, kind `email/github/linkedin/cv/custom`, href, enabled, maks 6  | 3 tombol disabled (Email, GitHub, LinkedIn)                 |
| Contact header CTA | `profile.contact.email`                                                                       | Tombol disabled bila email kosong                           |
| Footer signature   | Tahun berjalan + `profile.name`; logo mengikuti header                                        | Nama fallback `Andri Wahyudi`; logo footer mengikuti header |
| CV                 | `cvMediaId`                                                                                   | Tidak ditampilkan                                           |

## Fitur CMS proyek

- Judul, ringkasan, slug, alt cover, SEO title/description, dan body Tiptap untuk ID/EN.
- Cover proyek opsional; tanpa cover tampil `NoImagePlaceholder`.
- Draft, preview privat, publish/unpublish atomik, dan snapshot terbit terpisah dari draft.
- Urutan proyek (`sortOrder`/`publishedSortOrder`) dan halaman daftar semua proyek.
- Website/GitHub URL + toggle tampil per proyek; Home menampilkan maks 4 kartu sesuai urutan terbit.
- Hapus proyek dua langkah; media yang tidak lagi direferensikan dapat dibersihkan.

## Model data ringkas

- `media_assets`: metadata file; kind `project_image`, `cv_pdf`, `logo_image`, `home_image`; byte di filesystem runtime.
- `profile_drafts`, `profile_publications`: `content` JSON + media refs (`cv`, logo terang/gelap, home image 1/2, home map).
- `projects`: status publish, urutan draft/publikasi, cover draft/publikasi, link Website/GitHub draft/publikasi + toggle.
- `project_drafts`, `project_publications`: konten dua bahasa dan body; `project_slug_history`: redirect slug lama.
- `site_settings`, tabel Better Auth.
- Migrasi terakhir: `0015_melodic_spiral` (drop `featured`/`published_featured` proyek); sebelumnya `0014_handy_grandmaster` (link/toggle proyek). Tidak ada migrasi Jurnal karena belum ada model.

## Menjalankan dan memverifikasi

```bash
bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun run dev --host 127.0.0.1
bun run lint
bun run typecheck
bun run build
bun run test:api
```

- Test suite penuh memakai `andri_test` dan upload test; jangan mengarahkan ke `andri_dev`.
- Wrapper `test:api` meneruskan argumen Playwright; subset dapat dijalankan dengan `-g` setelah seed/isolasi wrapper.
- Gate final regresi yang dipakai pada wave terakhir: lint, typecheck, build, `test:api` penuh 3×, isolated Home 3×, Prettier, `git diff --check`.
- `bun run check` bersih; `.claude/` sudah di-ignore Prettier dan file settings lokal tidak diformat ulang.

## Yang sudah dihapus / ditunda

- Route `/about` dan section Pendidikan di Home; schema/field `education`, `stack`, `fullStackSince` dihapus dari profil.
- `featured`/`publishedFeatured` proyek dihapus pada Wave 27 (migrasi `0015_melodic_spiral`); Home memakai `publishedSortOrder`.
- Dummy image runtime/proyek dihapus; `indonesia-map.svg`, favicon, dan fonts tetap.
- Jurnal belum punya model konten.
- Motion belum diimplementasikan; skill GSAP sudah dihapus pada pembersihan 13 Desember; wave motion belum diputuskan.
- Field `location`, `contact.linkedin`, dan `contact.github` masih disimpan/divalidasi tetapi belum dirender di publik; kontak publik memakai `contactButtons` dan `contact.email` untuk CTA. Kandidat cleanup/penyambungan UI.
- Deployment/VPS dan persetujuan konten final masih menunggu keputusan Andri.

## Dokumen terkait

- [Referensi halaman dan CMS](./pages-cms-reference.md)
- [Rencana induk](./portfolio-master-plan.md)
- [Arsitektur](./portfolio-architecture.md)
- [Brief konten](./portfolio-content-brief.md) dan [kesiapan konten](../archive/agents-legacy/portfolio-content-readiness.md)
- [Brief desain](./portfolio-design-brief.md)
- [Standar kode](./coding-standards.md)
- [Audit pre-motion](../archive/agents-legacy/pre-motion-audit-2026-12-08.md)
- [Pola kerja mandor](./mandor-workflow.md)

# Peta kode portfolio Andri

Peta ini menjelaskan kode pada 8 Desember 2026 setelah Wave 27 (baseline hygiene `2d67175`; hash terbaru di `git log`). Untuk daftar halaman/fitur/CMS yang lengkap, baca [inventaris project](docs/agents/project-inventory.md); untuk istilah dasar, buka [glosarium](docs/guides/glossary.md). Jika baru menjalankan repo, mulai di [setup lokal](docs/guides/local-a-to-z.md).

## Model mental satu menit

```text
Browser pengunjung / admin
        │ URL atau permintaan HTTP
        ▼
src/routes/       alamat halaman dan endpoint API
        │
        ▼
src/modules/      aturan fitur, validasi, server, komponen
       ├────────── PostgreSQL via Drizzle: profil, proyek, media metadata, snapshot publikasi
       └────────── filesystem runtime: byte gambar/PDF yang diunggah
```

Route adalah alamat tujuan; modul server menjalankan aturan; database menyimpan data dan snapshot; file upload berada di folder terpisah. Kode browser tidak membawa koneksi database.

- `messages/id.json` dan `messages/en.json` memuat teks UI (label, heading, error).
- Konten profil/proyek berasal dari PostgreSQL; draft dan publikasi adalah jalur terpisah.
- `src/paraglide/` dan `src/routeTree.gen.ts` dihasilkan generator; jangan edit manual.
- Tailwind + token `@theme` di `src/styles.css`; halaman publik memakai sistem editorial, admin memakai komponen shadcn/Base UI.

## Halaman publik

| URL                                        | Source route                    | Ringkas                                                                                                    |
| ------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/id`, `/en`                               | `src/routes/index.tsx`          | Beranda: Hero, `01` About, `02` Projects (maks 4), `03` Tech Stack, `04` Experience, `05` Contact, footer. |
| `/id/projects`, `/en/projects`             | `src/routes/projects.index.tsx` | Semua proyek terbit dalam grid kartu Home; empty state dan footer.                                         |
| `/id/projects/:slug`, `/en/projects/:slug` | `src/routes/projects.$slug.tsx` | Detail artikel; cover/NoImage, link Website/GitHub, body, footer; not-found/unavailable.                   |
| `/id/jurnal`, `/en/journal`                | `src/routes/journal.index.tsx`  | Jurnal empty state; belum ada model konten; noindex.                                                       |
| Path tidak dikenal                         | `src/routes/__root.tsx`         | 404 full-screen terpusat, links Home/Projects, noindex.                                                    |

## Halaman admin (owner-only)

| URL                                          | Source route                                                | Fungsi                                                       |
| -------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| `/login`                                     | `src/routes/login.tsx`                                      | Login owner.                                                 |
| `/admin`                                     | `src/routes/admin.tsx`                                      | Dashboard.                                                   |
| `/admin/profile`                             | `src/routes/admin.profile.tsx`                              | Edit profil, media, Tech Stack, Experience, Contact buttons. |
| `/admin/profile/preview`                     | `src/routes/admin.profile_.preview.tsx`                     | Preview privat ID/EN.                                        |
| `/admin/projects`                            | `src/routes/admin.projects.index.tsx`                       | Daftar, buat, urutkan, hapus proyek.                         |
| `/admin/projects/new`                        | `src/routes/admin.projects.new.tsx`                         | Buat proyek.                                                 |
| `/admin/projects/:projectId`                 | `src/routes/admin.projects.$projectId.tsx`                  | Edit draft dua bahasa, cover, link/toggle, SEO, body.        |
| `/admin/projects/:projectId/preview/:locale` | `src/routes/admin.projects.$projectId_.preview.$locale.tsx` | Preview proyek per locale.                                   |

Setiap endpoint admin memeriksa sesi Better Auth dan `OWNER_USER_ID` di server.

## Alur data

### Profil

1. Admin membuka `/admin/profile`; komponen di `src/modules/profile/components/` memuat draft dari API admin.
2. Save mengirim `PUT /api/admin/profile`; route memeriksa owner, validasi Zod, lalu `saveProfileDraft` di `src/modules/profile/server/profile.server.ts` menulis `profile_drafts`.
3. Publish memanggil `POST /api/admin/profile/publish`; server memvalidasi dan menyalin content JSON + media references ke `profile_publications` dalam transaksi.
4. Halaman publik membaca `profile_publications` (atau fallback) lewat loader/server function; preview membaca draft dengan URL media admin.

Content JSON menyimpan hero, About, Tech Stack, Experience, Projects description, dan Contact buttons. Media references (CV, logo terang/gelap, dua gambar Home, peta) berada di kolom tabel profil.

### Proyek

1. `POST /api/admin/projects` membuat baris proyek draft.
2. `PUT /api/admin/projects/:id` menyimpan terjemahan ID/EN, cover, link/toggle, dan SEO ke `project_drafts`.
3. Publish menyalin draft ke `project_publications` dan kolom published pada `projects`; draft dan publikasi terpisah.
4. Halaman publik membaca `project_publications` + kolom published; Home memakai urutan `publishedSortOrder` dan maksimal 4 kartu.
5. Hapus adalah alur dua langkah; slug lama disimpan di `project_slug_history` untuk redirect.

### Media

- Upload admin → validasi tipe/ukuran → `src/integrations/filesystem/local-media.server.ts` menulis byte ke `UPLOAD_DIR_*` → metadata ke `media_assets`.
- Kind: `project_image`, `cv_pdf`, `logo_image`, `home_image` (termasuk peta).
- File privat hanya disajikan melalui `/api/admin/media/:id`; media publik hanya jika direferensikan publikasi lewat `/api/media/:id`.
- Backup database dan root upload harus berpasangan.

## Peta endpoint utama

| Endpoint                            | Akses  | Fungsi                                  |
| ----------------------------------- | ------ | --------------------------------------- |
| `GET /api/health`                   | publik | Cek DB `SELECT 1`; 503 aman bila gagal. |
| `ALL /api/auth/*`                   | publik | Better Auth.                            |
| `GET /api/projects/:locale[/:slug]` | publik | Proyek terbit JSON.                     |
| `GET /api/media/:id`                | publik | Media dari publikasi.                   |
| `/api/admin/profile...`             | owner  | Draft, preview, publish/unpublish.      |
| `/api/admin/projects...`            | owner  | CRUD, preview, publish, order.          |
| `/api/admin/media...`               | owner  | Upload/baca/hapus media privat.         |
| `/robots.txt`, `/sitemap.xml`       | publik | Crawl policy dan URL terbit.            |

`vite.config.ts` memetakan halaman ke prefiks `/id` dan `/en`; `src/routeTree.gen.ts` dibuat generator.

## Saat mengubah bagian tertentu

| Perubahan                | Mulai dari                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Label/teks UI ID/EN      | `messages/id.json`, `messages/en.json`; kompilasi via `bun run typecheck`.                                                              |
| Layout/interaksi publik  | `src/routes/` → `src/modules/<fitur>/components/` → token Tailwind di `src/styles.css`.                                                 |
| Konten profil/CMS        | `profile/schemas.ts` → `profile/components/` → `profile/server/profile.server.ts` → API admin → tests.                                  |
| Proyek/CMS/urutan        | `projects/schemas.ts` → `project-admin-*` → `projects/server/projects.server.ts` → API admin → tests.                                   |
| Media/cover/CV/logo/peta | `modules/media/` → `integrations/filesystem/local-media.server.ts` → `media_assets`; backup DB + upload.                                |
| Login/otorisasi          | `modules/auth/server/owner-access.server.ts`, `auth.server.ts`, route admin, `tests/api/auth.spec.ts`.                                  |
| SEO/sitemap              | `modules/seo/`, `routes/sitemap[.]xml.ts`, `routes/robots[.]txt.ts`, metadata route.                                                    |
| Tema                     | `modules/theme/`, token `:root`/`.dark` di `src/styles.css`, script awal di `__root.tsx`.                                               |
| Motion                   | Belum diimplementasikan; skill GSAP sudah dihapus pada pembersihan 13 Desember; jangan tambah dependency sebelum arah motion disetujui. |

## Verifikasi

```bash
bun run lint
bun run typecheck
bun run build
bun run test:api
```

`bun run test:api` memakai `andri_test` + upload test dan meneruskan argumen Playwright (subset bisa dengan file/`-g`). Suite penuh saat ini 43 tes; final regresi memakai 3× suite penuh + 3× isolated Home. Jangan menjalankan full suite langsung dengan `bunx playwright test` karena melewati seed/isolasi.

## Indeks panduan

- [Inventaris project lengkap](docs/agents/project-inventory.md)
- [Referensi halaman dan CMS per field](docs/agents/pages-cms-reference.md)
- [Rencana induk](docs/agents/portfolio-master-plan.md)
- [Glosarium](docs/guides/glossary.md)
- [Setup dari nol](docs/guides/local-a-to-z.md)
- [Workflow harian](docs/guides/workflow.md)
- [Alur FE–BE](docs/guides/development.md)
- [Testing](docs/guides/testing.md)
- [Bruno](docs/guides/bruno-local.md)
- [Library](docs/guides/libraries.md)
- [Folder/config](docs/guides/folders-and-config.md)
- [Arsip wave/audit agen](docs/agents/README.md)

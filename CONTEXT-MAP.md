# Peta kode portfolio Andri

Peta ini menjelaskan kode yang ada pada 5 Desember 2026. Jika baru belajar istilahnya, buka [glosarium](docs/guides/glossary.md); jika belum pernah menjalankan repo, mulai di [setup lokal](docs/guides/local-a-to-z.md).

## Model mental satu menit

Bayangkan pengunjung memesan dari meja depan, lalu staf mengambil informasi dari ruang kerja:

```text
Browser pengunjung / admin
        │ URL atau permintaan HTTP
        ▼
src/routes/       alamat halaman dan endpoint API
        │
        ▼
src/modules/      aturan fitur, validasi, dan operasi server
       ├────────── PostgreSQL melalui Drizzle: data dan snapshot terbit
       └────────── filesystem lokal: byte gambar/PDF yang diunggah
```

Route adalah **alamat tujuan**—seperti nomor ruang. Modul server adalah **petugas yang menjalankan aturan**. Database adalah **buku catatan permanen**. File upload berada di folder tersendiri. Kode browser tidak boleh membawa koneksi database.

`messages/id.json` dan `messages/en.json` memuat kata-kata UI, misalnya label tombol. Narasi profil dan artikel proyek berasal dari PostgreSQL. Folder `src/paraglide/` adalah hasil compiler pesan; jangan mengeditnya manual.

## Cerita 1: pengunjung meminta daftar proyek

Contoh GET yang bisa dibaca tanpa login: `GET /api/projects/id`.

1. Request menuju `src/routes/api/projects/$locale.ts`. Bagian `$locale` pada nama file berarti bagian URL yang nilainya berubah, di sini `id` atau `en`.
2. Route memeriksa bahasa lewat `localeParamSchema` di `src/modules/projects/schemas.ts`.
3. Handler memanggil `listPublishedProjects(locale)` di `src/modules/projects/server/projects.server.ts`.
4. Fungsi itu membaca `project_publications` dan hanya mengikutkan proyek yang berstatus terbit di tabel `projects`.
5. Jika belum ada proyek terbit, hasil yang benar adalah HTTP `200` dengan array kosong `[]`. Jika database tidak tersedia, route membalas `503` dengan error aman—bukan array kosong palsu.

Halaman HTML daftar proyek menggunakan route `src/routes/projects.index.tsx`. Detail halaman berada di `src/routes/projects.$slug.tsx`; padanan JSON detail ditangani `src/routes/api/projects/$locale/$slug.ts`. Kedua jalur publik membaca snapshot terbit, bukan draft.

## Cerita 2: pemilik menyimpan draft dua bahasa

Contoh ini mengikuti alur tes sintetis `tests/api/projects.spec.ts`; slug dibuat unik oleh tes dan tidak mengasumsikan ada data pribadi di database.

1. Pemilik membuka `/admin/projects/new`. Halaman dibentuk oleh `src/routes/admin.projects.new.tsx` dan komponen proyek di `src/modules/projects/components/`.
2. Form menyiapkan satu judul/ringkasan untuk `id` dan satu untuk `en`. Saat membuat proyek, `project-admin-requests.ts` mengirim `POST /api/admin/projects`; server mengembalikan ID proyek.
3. Setelah kedua terjemahan diisi, form mengirim `PUT /api/admin/projects/:projectId`. Route `src/routes/api/admin/projects/$projectId.ts` memeriksa sesi owner, memvalidasi input lewat skema proyek, lalu memanggil `saveProjectDraft`.
4. `saveProjectDraft` berada di `src/modules/projects/server/projects.server.ts`. Ia menyimpan nilai privat ke `project_drafts`; definisi tabel ada di `src/database/schema.ts`. Respons sukses adalah `{"saved":true}`.
5. Preview admin membaca draft. Daftar/halaman publik tetap membaca `project_publications`, sehingga save saja belum mengubah yang dilihat pengunjung.
6. Tombol Publish memanggil `POST /api/admin/projects/:projectId/publish`. `publishProject` memvalidasi dua bahasa dan menyalin nilai draft ke `project_publications` dalam transaksi database. Baru setelah itu halaman publik dapat membacanya.

**Analogi:** draft seperti naskah editor, snapshot seperti edisi yang sudah dibagikan. Menyunting naskah tidak mengubah edisi lama. Di proyek ini, itu diwujudkan oleh tabel `project_drafts` dan `project_publications` yang berbeda. Tes memeriksa daftar publik tetap tidak memuat proyek sebelum publish dan memuat kedua locale sesudah publish.

Untuk percobaan otomatis, `bun run test:api` memakai `andri_test` dan upload test, bukan `andri_dev`. Jangan menjalankan body mutasi contoh Bruno di database development sebagai smoke.

## Peta halaman dan endpoint

| Alamat yang dilihat pengguna                      | File route/source                                | Artinya                                                    |
| ------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| `/id`, `/en`                                      | `src/routes/index.tsx`                           | Beranda dalam bahasa pilihan.                              |
| `/id/about`, `/en/about`                          | `src/routes/about.tsx`                           | Halaman profil/tentang.                                    |
| `/id/projects`, `/en/projects`                    | `src/routes/projects.index.tsx`                  | Daftar proyek terbit.                                      |
| `/id/projects/:slug`, `/en/projects/:slug`        | `src/routes/projects.$slug.tsx`                  | Detail proyek terbit.                                      |
| `/login`, `/admin/profile`, `/admin/projects`     | `src/routes/login.tsx`, `src/routes/admin.*.tsx` | Login dan CMS privat.                                      |
| `/api/health`                                     | `src/routes/api/health.ts`                       | Pemeriksaan koneksi database tanpa detail rahasia.         |
| `/api/projects/:locale[/:slug]`                   | `src/routes/api/projects/`                       | Data proyek terbit berbentuk JSON.                         |
| `/api/media/:mediaId`                             | `src/routes/api/media/$mediaId.ts`               | Berkas media yang direferensikan publikasi.                |
| `/api/admin/projects...`, `/api/admin/profile...` | `src/routes/api/admin/`                          | Draft, preview, publikasi; setiap request memeriksa owner. |
| `/api/admin/media...`                             | `src/routes/api/admin/media.ts`, `$mediaId.ts`   | Upload dan kelola media privat.                            |
| `/api/auth/*`                                     | `src/routes/api/auth/$.ts`                       | Endpoint Better Auth yang dipakai login/sesi.              |
| `/robots.txt`, `/sitemap.xml`                     | `src/routes/robots[.]txt.ts`, `sitemap[.]xml.ts` | Kebijakan perayapan dan daftar halaman terbit.             |

`vite.config.ts` memetakan route halaman ke prefiks `/id` dan `/en`. File `src/routeTree.gen.ts` dibuat generator TanStack Router; jangan mengeditnya manual.

## Saat mengubah bagian tertentu

| Perubahan                 | Mulai dari                                                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Label/tombol bahasa ID/EN | `messages/id.json`, `messages/en.json`; kompilasi melalui `bun run typecheck`.                                                          |
| Layout atau interaksi     | Route halaman → komponen di `src/modules/<fitur>/components/` → `src/styles.css` atau utility Tailwind.                                 |
| Input proyek              | `project-admin-editor.tsx` → `project-admin-requests.ts` → route API → `schemas.ts` → `projects.server.ts`.                             |
| Validasi/response API     | `src/routes/api/<fitur>/` → `src/modules/<fitur>/schemas.ts` → `server/` → tes yang relevan di `tests/api/`.                            |
| Kolom database            | `src/database/schema.ts` → `bun run db:generate` → review file SQL di `drizzle/` → migrasi dev dan test.                                |
| Cover/CV                  | `src/modules/media/` → `src/integrations/filesystem/local-media.server.ts` → database `media_assets`; backup database dan file bersama. |
| Login/otorisasi           | `src/modules/auth/server/owner-access.server.ts`, `auth.server.ts`, route admin, dan `tests/api/auth.spec.ts`.                          |
| Backup/restore            | [Runbook backup/restore](docs/runbooks/local-portfolio-backup-restore.md); verifikasi contoh di scratch/test.                           |

## Indeks panduan

- [Baca istilah dasar](docs/guides/glossary.md)
- [Jalankan proyek dari nol](docs/guides/local-a-to-z.md)
- [Ikuti workflow harian](docs/guides/workflow.md)
- [Pahami alur FE–BE](docs/guides/development.md)
- [Buat tes](docs/guides/testing.md)
- [Gunakan Bruno](docs/guides/bruno-local.md)
- [Pilih library](docs/guides/libraries.md)
- [Temukan folder dan config](docs/guides/folders-and-config.md)
- [Pelajari keputusan/arsip agent](docs/agents/README.md)

# CONTEXT MAP — portfolio Andri

Dokumen ini adalah peta kode **yang ada saat ini** (4 Desember 2026), bukan rencana struktur baru. Mulai dari [panduan lokal](docs/guides/local-a-to-z.md) jika baru pertama menjalankan proyek. Keputusan produk dan batas peran mandor/tukang tetap ada di `docs/agents/portfolio-master-plan.md` dan `docs/agents/mandor-workflow.md`.

## Satu layar

```text
Browser publik / admin
  └─ src/routes/ (halaman, loader, endpoint HTTP)
       ├─ src/modules/{profile,projects,media,auth,seo}/ (UI, validasi, aturan)
       │    ├─ src/database/ (Drizzle + PostgreSQL)
       │    └─ src/integrations/filesystem/ (byte upload lokal)
       ├─ src/components/ui/ (primitive shadcn/Base UI)
       ├─ messages/{id,en}.json → src/paraglide/ (teks UI)
       └─ src/styles.css (Tailwind v4 + token/aturan editorial)
```

**Alur publik:** URL `/id` atau `/en` dilokalkan oleh Paraglide; loader/server function membaca **snapshot terbit** dari database, lalu route merender halaman React dan metadata SEO. Konten profil dan proyek belum otomatis muncul hanya karena database kosong: pemilik perlu mengisi, menyimpan draft, lalu menerbitkan.

**Alur admin:** `/login` memakai Better Auth. Route `/admin` dan seluruh endpoint `/api/admin/*` memeriksa sesi serta ID yang cocok dengan `OWNER_USER_ID`. Form memvalidasi di client untuk umpan balik cepat, tetapi endpoint mengulang validasi Zod dan otorisasi. Save mengubah draft; preview membaca draft secara privat; publish menyalin snapshot lengkap ke data publik.

**Alur media:** upload admin → validasi format/ukuran di modul media → byte di direktori upload runtime → metadata di PostgreSQL. Route media publik hanya melayani aset yang memang direferensikan publikasi; media draft tetap privat. Direktori upload dan database harus dibackup sebagai pasangan.

## Peta folder dan berkas penting

| Lokasi                                                        | Fungsi dan aturan penempatan                                                                                                                                                           |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`                                                 | Route file TanStack: halaman publik/admin, loader, SEO head, dan handler HTTP. Jaga route tipis; letakkan aturan fitur di `modules/`. Nama `$slug`/`$projectId` berarti parameter URL. |
| `src/routes/api/`                                             | Endpoint JSON dan media. `admin/` privat; `projects/` dan `media/` hanya data terbit; `auth/$` delegasi ke Better Auth; `health` cek database.                                         |
| `src/modules/auth/`                                           | Client Better Auth, login/logout, pemeriksaan owner, server function proteksi admin, pemulihan password.                                                                               |
| `src/modules/profile/`                                        | Skema dan editor profil, tampilan beranda/tentang, operasi draft/publish profil.                                                                                                       |
| `src/modules/projects/`                                       | Skema proyek dan dokumen Tiptap, daftar/detail publik, editor dan aksi admin, urutan/hapus, operasi draft/publish/slug.                                                                |
| `src/modules/media/`                                          | Picker, jenis media, validasi/upload/baca/hapus metadata dan kontrol akses media.                                                                                                      |
| `src/modules/seo/`                                            | Metadata, canonical/hreflang, sitemap, robots, konfigurasi indexing.                                                                                                                   |
| `src/modules/admin/`                                          | Shell/navigasi admin.                                                                                                                                                                  |
| `src/components/ui/`                                          | Komponen primitive yang dipakai lintas fitur, dibangun dari shadcn/Base UI; bukan tempat aturan bisnis.                                                                                |
| `src/database/`                                               | `schema.ts` tabel konten, `auth-schema.ts` tabel Better Auth, `db.server.ts` pool `pg` dan instance Drizzle. Jangan impor koneksi database dari komponen client.                       |
| `src/integrations/filesystem/`                                | Adapter baca/tulis/hapus byte media pada filesystem lokal.                                                                                                                             |
| `src/lib/`                                                    | Utilitas lintas modul yang benar-benar dipakai; saat ini helper `cn`.                                                                                                                  |
| `src/styles.css`                                              | Import Tailwind/shadcn, token CSS, gaya editorial dan aturan responsif. Utility Tailwind juga dipakai langsung di komponen.                                                            |
| `src/router.tsx`                                              | Router dan normalisasi URL locale.                                                                                                                                                     |
| `src/server.ts`                                               | Entry server TanStack Start dan middleware locale Paraglide.                                                                                                                           |
| `src/routeTree.gen.ts`                                        | Route tree otomatis; jangan edit manual.                                                                                                                                               |
| `src/paraglide/`                                              | Runtime pesan otomatis dari Inlang/Paraglide; diabaikan Git, jangan edit manual.                                                                                                       |
| `src/assets/`, `src/config/`, `src/styles/`                   | Direktori yang tersedia untuk kebutuhan baru; saat ini tidak menjadi sumber utama aset/konfigurasi/gaya. Jangan membuat abstraksi hanya untuk mengisinya.                              |
| `public/`                                                     | Aset statis bawaan aplikasi, saat ini favicon. Jangan taruh upload admin di sini.                                                                                                      |
| `messages/`                                                   | JSON pesan antarmuka Indonesia/Inggris; berbeda dari konten profil/proyek yang tersimpan di database.                                                                                  |
| `project.inlang/`                                             | Konfigurasi locale dan cache compiler Paraglide (cache diabaikan Git).                                                                                                                 |
| `drizzle/`                                                    | SQL migrasi dan metadata/jurnal yang dihasilkan Drizzle Kit. Review SQL sebelum menerapkan.                                                                                            |
| `docker/` dan `docker-compose.yml`                            | PostgreSQL 17 lokal; init script membuat `andri_test` saat volume baru dibuat.                                                                                                         |
| `scripts/auth/`                                               | Provision/recover owner lokal, seed akun sintetis test, dan runner Playwright terisolasi.                                                                                              |
| `scripts/database/`                                           | Migrasi test serta verifikasi migrasi/restore.                                                                                                                                         |
| `scripts/media/`                                              | Cleanup orphan media lokal.                                                                                                                                                            |
| `scripts/rtk`, `scripts/te*`                                  | Tool agent lokal; bukan dependensi runtime web.                                                                                                                                        |
| `tests/api/`                                                  | Spesifikasi Playwright HTTP dan browser.                                                                                                                                               |
| `tests/auth/`                                                 | Tes keamanan target database untuk skrip auth.                                                                                                                                         |
| `tests/fixtures/`                                             | Akun dan state sintetis untuk tes.                                                                                                                                                     |
| `docs/agents/`                                                | Brief, keputusan, standar, handoff, audit, dan prompt tukang.                                                                                                                          |
| `docs/runbooks/`                                              | Prosedur operasi lokal, termasuk backup/restore.                                                                                                                                       |
| `docs/guides/`                                                | Panduan kerja manual A–Z, development, testing, dan library.                                                                                                                           |
| `.agents/skills/`, `.codex/`, `.tools/`                       | Skill/hook/tooling agent lokal; sebagian instalasi dan state diabaikan Git. Lihat `docs/agents/tooling.md` bila tersedia lokal.                                                        |
| `.env.example`                                                | Template nilai lokal; file aktif adalah `../portfolio-wave2.env` di luar repo.                                                                                                         |
| `dist/`, `node_modules/`, `test-results/`, `.playwright-mcp/` | Artefak build/dependency/test/inspeksi, bukan source; diabaikan Git.                                                                                                                   |

Folder global seperti `stores/`, `providers/`, `middlewares/`, `hooks/`, `utils/`, `schemas/`, dan `api/` di bawah `src` **tidak ada sebagai kewajiban**. State dan skema tinggal dekat modul pemilik; tambah folder hanya jika penggunaan nyata memerlukannya.

## Peta route

| URL                                                       | Sumber                                     | Isi/akses                                                   |
| --------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------- |
| `/id`, `/en`; `/id/about`, `/en/about`                    | `index.tsx`, `about.tsx`                   | Profil/beranda publik.                                      |
| `/id/projects`, `/en/projects`; `.../:slug`               | `projects.index.tsx`, `projects.$slug.tsx` | Daftar/detail proyek terbit; slug lama dapat redirect.      |
| `/login`                                                  | `login.tsx`                                | Login pemilik.                                              |
| `/admin`, `/admin/profile`, `/admin/projects` dan anaknya | `admin*.tsx`                               | Editor, preview, urutan, dan publikasi privat.              |
| `/api/auth/*`                                             | `api/auth/$.ts`                            | Handler Better Auth.                                        |
| `/api/admin/*`                                            | `api/admin/`                               | Operasi privat; cek owner pada server untuk setiap request. |
| `/api/projects/:locale[/:slug]`                           | `api/projects/`                            | JSON proyek terbit.                                         |
| `/api/media/:mediaId`                                     | `api/media/`                               | Media yang boleh diakses publik.                            |
| `/api/health`                                             | `api/health.ts`                            | Status database umum.                                       |
| `/robots.txt`, `/sitemap.xml`                             | route sejenis                              | SEO publik menurut konfigurasi indexing dan publikasi.      |

`vite.config.ts` mengubah URL publik ke prefix locale. Nama file route di atas adalah bentuk internal TanStack, jadi jangan menyimpulkan URL publik dari nama file saja.

## Jalur baca saat mengubah fitur

1. **Halaman/UX:** route terkait → komponen di modul → pesan `messages/id.json` dan `messages/en.json` → `src/styles.css`/primitive UI.
2. **Data/API:** route API → `modules/<fitur>/schemas.ts` → `modules/<fitur>/server/` → `src/database/schema.ts` → migrasi `drizzle/`.
3. **Auth:** `admin.tsx` dan endpoint admin → `owner-access.server.ts` → `auth.server.ts` → tabel `auth-schema.ts`.
4. **Media:** picker/endpoint → `media.server.ts` → adapter filesystem → tabel `media_assets`.
5. **SEO:** head route → `modules/seo/seo.ts` → konfigurasi/sitemap server → snapshot publikasi.

## Baca berikutnya

- [Setup dan operasi lokal A–Z](docs/guides/local-a-to-z.md)
- [Cara development FE dan BE](docs/guides/development.md)
- [Cara kerja harian dan alur perubahan](docs/guides/workflow.md)
- [Cara membuat dan menjalankan tes](docs/guides/testing.md)
- [Semua library dan penerapannya](docs/guides/libraries.md)
- [Semua folder, artefak ignored, dan konfigurasi](docs/guides/folders-and-config.md)

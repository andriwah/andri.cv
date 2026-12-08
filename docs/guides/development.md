# Development FE–BE

Panduan ini menerangkan bagaimana satu perubahan bergerak dari tampilan sampai data. FE (frontend) adalah bagian browser yang digunakan orang; BE (backend) adalah kode server yang memeriksa hak akses dan data. Lihat [glosarium](glossary.md) bila istilahnya masih baru. Daftar halaman, fitur, CMS, dan data terbaru ada di [inventaris project](../agents/project-inventory.md).

## Model singkat

```text
React UI → route → validasi dan aturan server → Drizzle → PostgreSQL
             │                                  └──────→ folder upload
             └─ response → UI atau HTML halaman publik
```

**Analogi:** form adalah meja penerima; route memilih permintaan yang datang; modul server memeriksa formulir dan menjalankan aturan; database menyimpan hasil. Browser tidak pernah terhubung langsung ke database.

## Contoh FE: teks tombol

Misalnya label tombol di editor salah eja.

1. Cari pemanggilan pesan di komponen, misalnya komponen proyek dalam `src/modules/projects/components/`.
2. Ubah padanan di `messages/id.json` dan `messages/en.json`.
3. Jalankan `bun run typecheck`; script ini menjalankan `bun run i18n:compile` lalu TypeScript.
4. Buka UI dalam kedua bahasa untuk memastikan tombol tampil.

Jangan menaruh isi artikel, bio, atau detail pekerjaan di `messages/`. File itu untuk teks antarmuka; konten personal disimpan di CMS/database.

## Contoh full stack: menyimpan proyek

Editor proyek memperlihatkan bagian FE–BE dengan jelas:

1. **Komponen FE:** `src/modules/projects/components/project-admin-editor.tsx` menyusun form ID/EN. TanStack Form menyimpan nilai form sementara.
2. **Permintaan:** `project-admin-requests.ts` membuat `PUT /api/admin/projects/:projectId` dengan JSON yang berisi `coverMediaId`, `websiteUrl`, `githubUrl`, `showWebsite`, `showGithub`, dan dua item translation. Field `featured` sudah dihapus pada Wave 27.
3. **Route:** `src/routes/api/admin/projects/$projectId.ts` memastikan pengguna adalah owner, memanggil validasi/simpan, lalu mengembalikan `{"saved":true}` bila berhasil.
4. **Aturan dan validasi:** `src/modules/projects/schemas.ts` memeriksa locale, panjang judul/ringkasan, format slug, dan bentuk body editor. `saveProjectDraft` di `src/modules/projects/server/projects.server.ts` menerapkan aturan proyek.
5. **Data:** Drizzle menulis draft ke PostgreSQL melalui koneksi server di `src/database/db.server.ts`.
6. **Respons FE:** UI menunjukkan status atau error per field. Server tetap memvalidasi meskipun browser sudah melakukan validasi.

**Hasil yang diharapkan:** setelah Save, owner dapat membuka preview privat. Daftar publik tetap tidak menampilkan perubahan sampai Publish. `tests/api/projects.spec.ts` memeriksa batas ini menggunakan teks sintetis pada database test.

## Halaman publik dan server rendering

Route halaman memakai TanStack Router. File `src/routes/projects.$slug.tsx` menyiapkan detail proyek; operasi server mengambil data publik dari `project_publications` lewat `getPublishedProject` di `src/modules/projects/server/projects.server.ts`. React kemudian merender HTML/body. Slug lama bisa diarahkan ke slug aktif melalui riwayat slug.

`GET /api/projects/id` adalah endpoint JSON terpisah, ditangani `src/routes/api/projects/$locale.ts`. Route memeriksa locale, lalu memanggil `listPublishedProjects('id')`. `GET /api/health` ditangani `src/routes/api/health.ts`; saat sehat, status HTTP `200` dan JSON `{"status":"ok","database":"connected"}` menunjukkan query `SELECT 1` berhasil. Jika DB tidak tersedia, hasilnya `503` dengan pesan umum.

Loader halaman yang perlu database memanggil `createServerFn`/fungsi server. Jangan mengimpor `src/database/db.server.ts` ke komponen yang berjalan di browser; modul itu memegang koneksi dan credential database.

## Form, JSON, dan rich text

TanStack Form menjaga nilai field, status submit, dan validasi browser. Zod memeriksa bentuk data. Backend menjalankan validasi lagi karena request bisa dibuat di luar form.

Body proyek adalah dokumen JSON Tiptap, bukan HTML bebas. `src/modules/projects/components/rich-editor.tsx` mengedit dokumen. `parseEditorDocument` di `src/modules/projects/schemas.ts` membatasi node dan mark yang boleh disimpan. `project-content.tsx` merender dokumen tervalidasi sebagai elemen React.

Jika error server muncul, hubungkan ke field yang tepat dan pertahankan input. Tes perubahan field di route/komponen yang sesuai, termasuk error dan status loading.

## Dua jenis bahasa

Ada dua jalur yang berbeda:

- **UI copy:** teks tombol/label di `messages/id.json` dan `messages/en.json`, dibaca dengan fungsi pesan `m` dari Paraglide. Compiler menulis runtime ke `src/paraglide/`; jangan edit hasil generated itu.
- **Konten CMS:** profil dan proyek punya nilai `id` dan `en` di PostgreSQL. Simpan keduanya, lihat preview untuk masing-masing bahasa, lalu publish.

`vite.config.ts`, `project.inlang/settings.json`, `src/server.ts`, dan `src/router.tsx` bekerja bersama untuk memilih locale/URL. Contoh halaman publiknya `/id/projects` dan `/en/projects`.

## Backend dan database

**Drizzle ORM** adalah cara TypeScript membaca/menulis PostgreSQL dengan query bertipe. **Drizzle Kit** mengelola file migrasi. Schema tabel bisnis ada di `src/database/schema.ts`; schema Better Auth ada di `src/database/auth-schema.ts`.

Jika menambah kolom:

```bash
bun run db:generate
bun run db:migrate
bun run db:migrate:test
```

Pertama edit schema dan generate migrasi; baca SQL di `drizzle/` sebelum menjalankan migrasi. `db:migrate` mengubah `andri_dev`, sedangkan script `db:migrate:test` memakai `DATABASE_URL_TEST`. Jangan menggunakan `drizzle push` sebagai alur repo ini.

Untuk tindakan yang menyentuh beberapa tabel, server dapat menggunakan transaksi. Contoh publish proyek menyalin dua locale dari draft ke snapshot bersama dalam satu transaksi. Tes untuk perubahan schema harus mencakup DB test; verifier proyek ada sebagai `bun run db:verify:projects`.

## Login dan batas owner

Better Auth menangani email/password, hash password, cookie, dan session. Signup publik dimatikan. Otorisasi CMS adalah pemeriksaan tambahan: ID sesi harus cocok dengan `OWNER_USER_ID` di `src/modules/auth/server/owner-access.server.ts`. Setiap endpoint admin memeriksa server-side; redirect browser saja bukan perlindungan.

Saat mengubah route admin, periksa anonymous, login valid non-owner, serta owner pada endpoint langsung dan UI. Tes auth ada di `tests/api/auth.spec.ts`.

## Upload media

File gambar/PDF tidak disimpan di PostgreSQL: byte-nya berada di `UPLOAD_DIR_DEV`, sedangkan metadata/reference ada di tabel `media_assets`. Adapter `src/integrations/filesystem/local-media.server.ts` membatasi file ke folder runtime privat. Jangan menaruh upload di `public/`, `src/`, atau `dist/`.

Cover menerima JPG/PNG/WebP dengan ukuran maks 5 MiB dan 6000 px per sisi/24 juta piksel. PDF CV maksimal 10 MiB. Upload test memakai `UPLOAD_DIR_TEST`, yang harus berbeda dari development. Database dan root upload harus dibackup sebagai pasangan.

Untuk file yatim di `UPLOAD_DIR_DEV`, jalankan `bun run media:cleanup-orphans --dry-run` terlebih dahulu. Script menolak database selain `andri_dev`, hanya menargetkan file yang tidak direferensikan dan berumur lebih dari 24 jam, lalu tanpa `--dry-run` menghapusnya. Jangan menjalankannya pada upload test atau tanpa backup DB + upload.

## Pemeriksaan dan bacaan terkait

Untuk perubahan kode, pilih cek berdasarkan dampak:

```bash
bun run check
bun run typecheck
bun run lint
bun run build
bun run test:api
```

Tes lengkap menggunakan DB/upload test. Hentikan server dev terlebih dahulu karena Playwright memulai server sendiri. Baca [testing](testing.md), [workflow](workflow.md), dan [folder/config](folders-and-config.md) untuk memilih cakupan serta menemukan file.

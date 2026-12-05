# Development manual: FE sampai BE

Mulai dari [setup lokal](local-a-to-z.md), [peta konteks](../../CONTEXT-MAP.md), dan [cara kerja harian](workflow.md). Dokumen ini menjelaskan cara mengubah fitur pada **struktur aktual**. Sebelum mengedit, baca [standar kode](../agents/coding-standards.md) dan brief terkait; konten personal harus terverifikasi.

## Siklus perubahan satu fitur

1. Tulis perilaku yang diinginkan: siapa yang boleh mengakses, data masuk/keluar, keadaan kosong/gagal, kedua bahasa, dampak SEO dan media.
2. Cari route dan modul pemilik melalui `CONTEXT-MAP.md`. Jangan menambah folder global atau state global tanpa kebutuhan lintas fitur yang terbukti.
3. Bila bentuk data berubah, ubah schema Zod/domain dan schema Drizzle yang relevan, lalu buat/review migrasi. Tentukan apakah data draft dan snapshot publikasi sama-sama perlu perubahan.
4. Implementasikan operasi BE di `modules/<fitur>/server/`; route API hanya memetakan request → auth → parsing/validasi → operasi → respons aman.
5. Implementasikan FE di komponen modul; route halaman menyiapkan loader, komposisi dan head. Tambah pesan ID/EN pada `messages/` untuk teks UI.
6. Tambah tes perilaku pada `tests/api/` dan jalankan check sesuai [panduan testing](testing.md).
7. Periksa `git diff` agar perubahan generated, rahasia, upload, dan artefak lokal tidak ikut commit. Dalam alur mandor/tukang proyek ini, tukang menyerahkan diff/bukti, mandor audit lalu commit bila lulus.

## Frontend

**Routing dan SSR.** Tambah halaman dengan file route di `src/routes/` memakai `createFileRoute`. `src/router.tsx` menghubungkan route tree generator dengan URL locale. Loader yang memerlukan database harus memanggil `createServerFn`/fungsi server, seperti `src/modules/profile/server/public-profile.functions.ts`; jangan mengimpor `db.server.ts` ke kode yang dapat masuk bundle browser. Untuk API HTTP, pakai `server.handlers` seperti `src/routes/api/health.ts`.

**Komponen.** UI milik fitur tinggal di `src/modules/<fitur>/components/`. Primitive bersama seperti `Button`, `Input`, `Label`, `Textarea` ada di `src/components/ui/` dan memakai Base UI/shadcn. Komponen publik memakai utility Tailwind v4 serta CSS editorial di `src/styles.css`. Gunakan token/editorial class yang sudah ada; tambahkan CSS ketika utility tidak cukup untuk aturan tipografi/layout yang berulang.

**Form.** Editor profil dan proyek memakai `useForm` dari TanStack Form, skema Zod untuk validasi form, lalu mengirim request. Pertahankan input ketika server gagal, tampilkan error field dan status, cegah publish saat simpan/upload masih berjalan. Backend tetap memvalidasi semua input; validasi FE bukan batas keamanan.

**Rich text.** Artikel proyek memakai Tiptap `StarterKit` di `src/modules/projects/components/rich-editor.tsx`. Simpan sebagai JSON terbatas; server `parseEditorDocument`/skema proyek menyaring node/mark yang diizinkan. Tampilkan JSON tervalidasi lewat komponen React di `project-content.tsx`, bukan HTML mentah.

**Bahasa.** Teks tombol/label/status berada di `messages/id.json` dan `messages/en.json`, dipanggil melalui `m` dari `src/paraglide/messages.js`. Konten profil/proyek adalah pasangan nilai ID/EN di database. `vite.config.ts`, `project.inlang/settings.json`, `src/server.ts`, dan `src/router.tsx` mengatur locale. Jika menambah label baru, isi **kedua** file pesan dan jalankan `bun run i18n:compile` atau `bun run typecheck`.

**SEO dan aksesibilitas.** Route publik membuat `head` melalui `modules/seo/seo.ts`; pastikan judul/deskripsi/canonical/hreflang sesuai data terbit dan locale. Admin/preview/login noindex. Gunakan heading bertingkat, label form, focus visible, skip link, alt gambar, dan uji layar desktop serta 390/320 px bila UI berubah. Motion tambahan belum masuk scope saat ini; akan dibahas pada wave terpisah.

## Backend/API

**Database.** `src/database/schema.ts` mendefinisikan tabel bisnis; `auth-schema.ts` tabel auth; `db.server.ts` membuat pool `pg` dan Drizzle. Pakai transaksi saat satu aksi menyentuh beberapa tabel, misalnya publish. Dalam model proyek, `project_drafts` dan `project_publications` terpisah; `projects` menyimpan status/urutan/media, `project_slug_history` mendukung redirect. Profil juga punya `profile_drafts` dan `profile_publications`. Simpan data terbit lengkap agar edit draft tidak bocor ke publik.

**Migrasi.** Setelah schema berubah, jalankan `bun run db:generate`, baca SQL dan snapshot yang dibuat, lalu `bun run db:migrate` untuk dev dan `bun run db:migrate:test` untuk test. Perubahan data lama yang rumit mungkin perlu SQL manual yang direview. Jangan mengedit migrasi yang sudah diterapkan di environment bersama; buat migrasi baru. Verifikasi migrasi dengan `bun run db:verify:projects` bila menyentuh model proyek.

**Auth.** Better Auth menyimpan kredensial dan sesi di PostgreSQL. `getOwnerAccess` mengecek sesi dan mencocokkan `session.user.id` dengan `OWNER_USER_ID`; semua endpoint admin perlu memakainya. Tidak ada signup publik. Password di-hash oleh Better Auth, bukan JWT sebagai enkripsi password. Jangan percaya proteksi route browser sebagai satu-satunya otorisasi.

**Endpoint.** Contoh peta operasi: `GET/PUT /api/admin/profile`, `POST /api/admin/profile/publish`; `GET/POST /api/admin/projects`, `GET/PUT/DELETE /api/admin/projects/:id`, `POST .../publish` atau `.../unpublish`, `PUT/POST /api/admin/projects/order`; `GET/POST /api/admin/media` dan `GET/DELETE /api/admin/media/:id`. Baca file route yang sesuai sebelum mengubah kontrak request/response. Respons kegagalan harus aman dan tidak menampilkan SQL, secret, path server, atau rincian internal.

**Media.** `modules/media/server/media.server.ts` menguji tipe/ukuran/signature dan memakai `sharp` untuk memvalidasi gambar. File disimpan via `integrations/filesystem/local-media.server.ts` di `UPLOAD_DIR`; metadata disimpan di tabel `media_assets`. Cover menerima JPG/PNG/WebP dengan batas saat ini 5 MiB, 6000 px per dimensi dan 24 juta piksel; CV PDF maksimal 10 MiB. Saat mengubah format/batas, ubah validasi, UI, tes, dan dokumen bersama. Jangan menaruh upload runtime di `public/`.

**Kegagalan.** Letakkan `try/catch` di batas database, filesystem, HTTP, dan auth yang dapat mengubah error menjadi hasil aman. Operasi murni tidak perlu `try/catch`. Operasi privat harus gagal tertutup saat database/auth tidak tersedia. Tes jalur gagal, terutama akses tanpa sesi/non-owner, input invalid, publish tidak lengkap, dan media tidak sah.

## Perintah kerja cepat

```bash
bun run dev --host 127.0.0.1
bun run i18n:compile
bun run db:generate
bun run db:migrate
bun run db:migrate:test
bun run check
bun run typecheck
bun run lint
bun run build
bun run test:api
```

Untuk mengirim request HTTP manual ke aplikasi lokal, lihat [panduan Bruno](bruno-local.md). Koleksi tersimpan pada `api/bruno/`; tes regresi otomatis tetap dijalankan dengan Playwright.

`bun run format` memformat seluruh repo; gunakan dengan sengaja dan review diff. `bun run db:verify:restore` adalah tes operasional yang membuat scratch DB/file lalu membersihkannya; baca runbook sebelum menjalankan pada lingkungan yang berisi data penting.

# Glosarium untuk mulai belajar

Istilah dijelaskan dari yang paling umum. Contoh menunjuk file yang benar-benar ada di repo. Untuk peta lengkap, lihat [CONTEXT-MAP](../../CONTEXT-MAP.md).

## Bagian-bagian web

### Browser

Program yang membuka halaman, seperti Firefox atau Chrome.

- **Analogi:** browser seperti pengunjung yang membaca menu di depan kantor.
- **Di repo ini:** browser meminta `/id/projects` lalu menampilkan React page dari `src/routes/projects.index.tsx`.

### Frontend (FE)

Bagian aplikasi yang dilihat dan digunakan orang: teks, tombol, form, dan layout.

- **Analogi:** meja layanan yang dilihat pelanggan.
- **Di repo ini:** editor proyek ada di `src/modules/projects/components/project-admin-editor.tsx`.

### Backend (BE)

Bagian server yang memeriksa hak akses, memvalidasi data, dan menjalankan aturan bisnis.

- **Analogi:** ruang staf di belakang meja layanan.
- **Di repo ini:** `src/modules/projects/server/projects.server.ts` menyimpan draft dan menerbitkan snapshot.

### Server

Program yang berjalan di mesin lokal atau host dan membalas permintaan browser. Saat pengembangan, `bun run dev --host 127.0.0.1` menjalankan server lokal pada port 3000.

### URL, route, dan parameter

URL adalah alamat yang diminta browser. Route adalah kode yang menangani alamat itu. Parameter adalah bagian alamat yang nilainya dapat berubah.

- **Analogi:** alamat gedung menunjuk ruang; nama `$slug` adalah papan nama yang bisa diganti.
- **Di repo ini:** `src/routes/api/projects/$locale/$slug.ts` menangani detail proyek. Pada `/api/projects/id/contoh-proyek`, parameter bernilai `locale=id` dan `slug=contoh-proyek`.

### API, request, dan response

API adalah cara program meminta data atau tindakan ke server. Request adalah permintaan yang dikirim; response adalah jawaban server.

- **Analogi:** formulir pesanan dan jawaban dari meja layanan.
- **Di repo ini:** `GET /api/health` adalah request baca. Handler `src/routes/api/health.ts` menjawab dengan status database.

### HTTP GET dan POST

GET biasanya meminta atau membaca data. POST biasanya meminta server melakukan tindakan. PUT umumnya mengganti data; DELETE meminta penghapusan. Arti pastinya ditentukan kontrak route.

- **Analogi:** GET seperti melihat catatan; POST/PUT/DELETE seperti menyerahkan instruksi untuk mengubahnya.
- **Di repo ini:** GET `/api/projects/id` membaca publikasi. POST `/api/admin/projects` membuat draft, jadi jangan kirimnya sebagai smoke ke database development.

### Kode status

Angka pada response yang menunjukkan hasil. `200` berarti request berhasil, `201` berarti resource baru dibuat, `400` berarti input tidak diterima, `401` berarti sesi tidak ada/tidak sah, `403` berarti pengguna tidak diizinkan, `404` berarti tidak ditemukan, dan `503` berarti layanan belum tersedia.

- **Analogi:** tanda hasil pada kuitansi.
- **Di repo ini:** `/api/health` membalas `200` saat database tersambung dan `503` saat database tidak tersedia. Jangan menafsirkan `503` sebagai daftar kosong.

### Komponen React

Bagian tampilan yang dapat dipakai ulang dan menerima data/aksi.

- **Analogi:** satu bagian meja layanan, misalnya formulir alamat.
- **Di repo ini:** `project-admin-editor.tsx` menyusun field proyek; komponen kecil rich text ada di `rich-editor.tsx`.

## Data dan aturan

### Database

Tempat menyimpan data yang perlu tetap ada setelah server dimatikan.

- **Analogi:** buku catatan kantor; menutup kantor tidak menghapus isinya.
- **Di repo ini:** PostgreSQL menyimpan profil, proyek, publikasi, media, pengguna, dan sesi. File gambar/PDF disimpan terpisah.

### Schema

Deskripsi bentuk dan batas data yang diterima.

- **Analogi:** daftar kolom yang wajib pada formulir.
- **Di repo ini:** Drizzle schema pada `src/database/schema.ts` menggambarkan tabel. Schema Zod pada `src/modules/projects/schemas.ts` memeriksa input API.

### Zod dan validasi

Zod adalah library untuk memeriksa apakah nilai sesuai aturan, misalnya slug hanya berisi huruf kecil, angka, dan tanda hubung.

- **Analogi:** petugas memeriksa formulir sebelum menyimpannya.
- **Di repo ini:** form memberi umpan balik di browser, lalu route server memvalidasi lagi. Pemeriksaan browser saja tidak melindungi database.

### Drizzle ORM dan Drizzle Kit

Drizzle ORM menerjemahkan query TypeScript menjadi operasi database bertipe. Drizzle Kit membantu membuat dan menerapkan file migrasi.

- **Analogi:** ORM adalah penerjemah bahasa; Kit adalah alat untuk menyiapkan dan menerapkan perubahan buku catatan.
- **Di repo ini:** ORM dipakai lewat `src/database/db.server.ts`; Kit diatur oleh `drizzle.config.ts` dan perintah `bun run db:generate`/`bun run db:migrate`.

### Migrasi database

File berurutan yang mengubah struktur database, misalnya menambah kolom. Migrasi membuat perubahan schema bisa diulang pada dev dan test.

- **Analogi:** instruksi resmi untuk menambah kolom baru pada buku catatan tanpa menyusun ulang semua halaman.
- **Di repo ini:** file SQL ada di `drizzle/`. Setelah mengubah `src/database/schema.ts`, buat migrasi, baca SQL, lalu terapkan pada `andri_dev` dan `andri_test`.

### Draft, preview, publish, dan snapshot

- **Draft:** salinan kerja privat yang boleh diedit.
- **Preview:** cara pemilik melihat draft tanpa menampilkannya ke pengunjung.
- **Publish:** tindakan menyalin draft yang lengkap ke versi publik.
- **Snapshot:** salinan terbit yang dibaca halaman pengunjung.

**Analogi:** draft adalah naskah editor; snapshot adalah edisi yang sudah dibagikan. Di proyek ini, draft proyek disimpan di `project_drafts`, publikasi di `project_publications`; tombol Save saja tidak menerbitkan konten.

### Database development dan test

Development (`andri_dev`) menyimpan pekerjaan lokal yang ingin dipertahankan. Test (`andri_test`) boleh diisi dan dibersihkan oleh tes sintetis.

- **Analogi:** dua meja kerja dengan label berbeda; jangan meletakkan latihan di meja arsip asli.
- **Di repo ini:** `bun run test:api` memaksa server Playwright menggunakan database dan folder upload test. Jangan mengubah `DATABASE_URL_TEST` agar menunjuk dev.

## Bahasa dan akses

### Locale dan i18n

Locale adalah pilihan bahasa untuk satu halaman. i18n adalah singkatan dari internasionalisasi: menyiapkan aplikasi agar mendukung beberapa bahasa.

- **Analogi:** label ruang yang tersedia dalam dua bahasa.
- **Di repo ini:** URL publik memakai `/id` atau `/en`. `vite.config.ts` mengatur URL locale.

### Paraglide dan pesan UI

Paraglide menghubungkan teks antarmuka dengan file pesan untuk tiap bahasa.

- **Analogi:** label tombol punya kartu terjemahan ID dan EN.
- **Di repo ini:** edit `messages/id.json` dan `messages/en.json`, lalu kompilasi melalui `bun run typecheck`. Jangan menaruh narasi pribadi proyek di file pesan; konten itu milik database CMS.

### Sesi, cookie, dan owner

Sesi membuktikan pengguna sudah login. Cookie adalah nilai yang dikirim browser untuk mengenali sesi pada request berikutnya. Owner adalah satu akun yang ID-nya cocok dengan `OWNER_USER_ID` di server.

- **Analogi:** kartu akses gedung dan daftar nama orang yang boleh masuk ruang admin.
- **Di repo ini:** Better Auth mengelola sesi; `src/modules/auth/server/owner-access.server.ts` memeriksa owner. Menyembunyikan tombol di browser tidak cukup sebagai otorisasi.

## Tes, dependency, dan file

### Tes API dan E2E

Tes API memeriksa request/response server. E2E (end-to-end) menjalankan alur seperti pengguna dari browser sampai respons aplikasi.

- **Analogi:** tes API memeriksa satu loket; E2E mencoba perjalanan pelanggan dari pintu masuk sampai selesai.
- **Di repo ini:** `tests/api/health.spec.ts` memeriksa GET health; `tests/api/auth.spec.ts` memeriksa login/admin di browser dan endpoint privat.

### Playwright runner dan Playwright MCP

Runner adalah alat otomatis yang menjalankan tes berulang. MCP adalah alat browser interaktif untuk memeriksa halaman secara langsung.

- **Analogi:** runner seperti mesin latihan dengan urutan yang sama; MCP seperti membuka halaman dan mengamatinya sendiri.
- **Di repo ini:** `bun run test:api` menjalankan runner regresi; Playwright MCP/Browser headed dipakai untuk inspeksi interaktif jika tersedia. Hasil inspeksi MCP tidak menggantikan assertion dalam file tes.

### Dependency dan lockfile

Dependency adalah paket kode luar yang dipakai aplikasi. Lockfile mencatat versi terpilih agar instalasi bisa diulang.

- **Analogi:** resep menyebut bahan; lockfile mencatat merek dan versi bahan yang benar-benar dipakai.
- **Di repo ini:** daftar/rentang paket ada di `package.json`, pilihan terpasang ada di `bun.lock`. Gunakan Bun; jangan membuat lockfile npm/pnpm.

### Generated, ignored, dan manual

- **Generated:** dibuat ulang oleh tool, misalnya `src/routeTree.gen.ts` atau `src/paraglide/`.
- **Ignored:** Git tidak mencatatnya, misalnya `.env.local`, `node_modules/`, dan `.tools/state/`.
- **Manual/source:** file yang diubah langsung, misalnya `src/routes/`, `messages/`, dokumentasi, dan tes.

**Penting:** ignored tidak berarti boleh dibuang. Upload development di `.tools/state/uploads/dev` adalah data kerja; backup sebelum pembersihan.

# Wave 3 — login admin khusus pemilik

Status: instruksi tukang setelah Wave 2 lulus (`062262d`). Dibuat 2 Desember 2026. Mandor merencanakan dan mengaudit; tukang mengubah kode serta menjalankan tes. Jangan commit atau push sebelum audit mandor lulus.

## Keputusan untuk wave ini

Gunakan **Better Auth dengan email dan password** untuk pengembangan lokal. Ini menjaga login tetap mandiri tanpa konfigurasi OAuth atau layanan email eksternal. Andri adalah satu-satunya pemilik yang dapat mengakses admin. Identitas pemilik yang diizinkan dikonfigurasi di server melalui ID akun yang stabil setelah provisioning; email kontak publik bukan aturan otorisasi. Kredensial asli Andri dibuat pada langkah setup yang dikendalikan Andri, bukan ditulis tukang di repo atau chat.

Better Auth mendukung `emailAndPassword.disableSignUp` untuk menutup pendaftaran publik. [Dokumentasi opsi](https://better-auth.com/docs/reference/options). Integrasi Drizzle memakai adapter resmi dan migrasi Drizzle Kit. [Dokumentasi adapter](https://better-auth.com/docs/adapters/drizzle). Dokumentasi integrasi TanStack yang ditemukan saat perencanaan berada pada kanal beta, sehingga tukang harus memeriksa API versi stabil yang dipasang dan tidak menaikkan seluruh stack ke beta hanya demi contoh. [Panduan integrasi](https://better-auth.com/docs/beta/integrations/tanstack).

Provisioning awal memakai jalur server/CLI resmi Better Auth agar hashing password dan hook autentikasi tetap dijalankan. CLI `create-admin` resmi tersedia namun memerlukan Admin plugin, yang juga menambah API manajemen pengguna. [Dokumentasi CLI](https://better-auth.com/docs/concepts/cli). Tukang boleh memakainya hanya jika bisa memastikan API pembuatan/pengelolaan pengguna tambahan tidak terbuka pada aplikasi final. Jika tidak, buat skrip bootstrap satu kali yang memakai API server Better Auth tanpa membuka signup publik; dokumentasikan cara kerja dan uji batasnya. Jangan menulis algoritma hash password sendiri. Bootstrap harus menolak membuat pemilik kedua atau menimpa akun yang sudah ada tanpa prosedur pemulihan yang jelas.

## Scope implementasi

1. Integrasikan Better Auth dengan Drizzle/PostgreSQL yang sudah ada. Tambahkan schema autentikasi dan migrasi yang ditinjau; database development dan test tetap terpisah. Secret dan base URL berasal dari env server dengan contoh nonrahasia di `.env.example`.
2. Mount handler Better Auth pada server route TanStack Start sesuai versi yang dipilih. Pastikan endpoint signup publik ditolak dan tidak ada jalur publik lain yang dapat membuat akun.
3. Sediakan halaman login sederhana, tombol logout, serta route admin shell minimal yang hanya terlihat setelah sesi pemilik diverifikasi di server. Admin shell hanya perlu membuktikan akses; editor konten belum masuk wave ini.
4. Buat satu operasi privat sederhana untuk membuktikan bahwa request endpoint langsung juga memeriksa sesi dan ID pemilik. Jangan hanya mengandalkan redirect client atau menyembunyikan tombol.
5. Sediakan provisioning akun pemilik lokal yang eksplisit dan dapat diulang secara aman. Pemulihan akses lokal didokumentasikan tanpa mengekspos password di argumen CLI, log, history shell, atau file repo. Kebijakan pemulihan VPS difinalkan sebelum deployment.
6. Gunakan TanStack Form dan Zod untuk login bila sesuai dengan API Better Auth. Gunakan shadcn/ui hanya untuk komponen yang dibutuhkan. Ikuti [standar kode](./coding-standards.md): named arrow function, tipe konkret tanpa `any` manual, validasi input, dan penanganan error pada batas server.

## Pengujian dan bukti

Tes Playwright tersimpan di repo memakai database test serta akun uji sementara. Playwright MCP dipakai untuk inspeksi interaktif; ini melengkapi runner, bukan pengganti tes regresi.

- Pengunjung tanpa sesi: `/admin` menuju login; operasi privat dan preview privat menolak akses.
- Akun pemilik: login, akses admin dan operasi privat berhasil; logout menutup akses.
- Akun nonpemilik yang punya sesi valid: tetap ditolak oleh server. Sediakan identitas uji melalui seed test yang terisolasi; jangan membuka signup produksi untuk kebutuhan tes.
- Signup publik ditolak bahkan lewat request endpoint langsung. Sesi kedaluwarsa/invalid ditolak.
- Input salah memberi pesan aman dan jelas. Secret dan detail database tidak muncul pada HTML, bundle client, respons, screenshot, maupun laporan tes.
- Migrasi dari database test kosong dan pengulangan migrasi tetap berhasil; typecheck, lint, build, serta tes Playwright API/E2E lulus.

## Batas dan kriteria selesai

Tidak ada CMS/editor proyek, upload media, SEO detail, dan motion pada wave ini. Desain login/admin cukup fungsional serta aksesibel; sistem editorial publik ditangani wave berikutnya. Bahasa utama situs belum diputuskan, sehingga jangan mengunci arsitektur locale pada wave ini.

Wave selesai hanya jika otorisasi server untuk pemilik terbukti pada route dan endpoint langsung, tidak ada registrasi publik, provisioning aman, semua pemeriksaan lulus, dan tukang menyerahkan diff/status serta hasil tes. Mandor mengaudit ulang dan membuat commit jika lulus.

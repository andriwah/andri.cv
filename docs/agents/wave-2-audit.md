# Audit Wave 2 — PostgreSQL, Drizzle, dan Playwright

Tanggal: 2 Desember 2026. Status: **perlu revisi; belum boleh commit**. Pembanding: commit Wave 1 `2ac36e5` dan [handoff Wave 2](./wave-2-handoff.md). Audit atas working tree, termasuk file baru yang belum di-stage. Mandor tidak mengubah kode aplikasi.

## Standards

1. Belum ada `any` manual pada file aplikasi/test yang diperiksa. `src/routeTree.gen.ts` berisi `as any` yang dibuat generator TanStack; file ini tidak boleh diedit manual. Aturan baru Andri ada di [standar kode](./coding-standards.md): tipe manual mengikuti bentuk data, `unknown` untuk input belum tervalidasi. Tukang perlu melaporkan bila generator menyediakan opsi resmi untuk menghilangkan `any`; jika tidak, dokumentasikan pengecualian generated ini.
2. `tests/api/health.spec.ts` menjalankan `docker compose stop postgres` lalu `start postgres` untuk menguji kegagalan koneksi. Ini mematikan database development dan test dalam satu service, sehingga tes dapat mengganggu pekerjaan lokal lain dan tidak terisolasi. Ubah uji kegagalan agar memakai service/database khusus test atau strategi kegagalan terkontrol yang tidak menghentikan PostgreSQL development. Jangan mengandalkan `finally` sebagai satu-satunya pemulihan jika proses tes dihentikan paksa.
3. `docker/postgres/init-test-db.sql` menetapkan owner `andri` secara literal, sedangkan Compose menerima `POSTGRES_USER` dari env. Bila nama pengguna lokal diubah, inisialisasi test database gagal. Selaraskan instruksi konfigurasi dan init script, atau batasi nama user secara eksplisit lalu validasi sebelum start.

## Spec

1. Tes Playwright dijalankan dengan `playwright.config.ts` yang memulai server memakai `DATABASE_URL_DEV` dari file env. Akibatnya tes `/api/health` mengakses database development, bukan `DATABASE_URL_TEST` yang diminta handoff. Perbaiki konfigurasi webServer agar tes selalu mengarah ke database test dan gagal jelas jika URL test tidak ada. Ini temuan penghalang utama.
2. Belum terlihat bukti migrasi dari database kosong, migrasi ulang yang idempotent, dan tes API berhasil dijalankan. README memuat perintah, tetapi itu bukan hasil. Tukang perlu mengirim exit status/output ringkas tanpa credential. Mandor belum menjalankan tes API karena test saat ini menghentikan service PostgreSQL bersama.
3. Playwright Test runner sudah dipasang, tetapi **Playwright MCP belum terdaftar/terlihat pada tool agent saat audit**. Permintaan Andri adalah menyiapkan MCP juga. Tukang perlu mengikuti arahan setup di bawah dan membuktikan tool `browser_navigate`/`browser_snapshot` muncul pada sesi baru; pemasangan package `@playwright/test` sendiri bukan setup MCP.

## Yang sudah sesuai

- Docker Compose membatasi port PostgreSQL ke loopback lokal.
- Schema Drizzle, migrasi SQL pertama, koneksi `db.server.ts`, serta health route server sudah ada.
- Health route menangkap kegagalan dan mengembalikan respons generik tanpa detail koneksi.
- Typecheck, lint, dan build lulus saat audit. Tes API dan migrasi belum dapat dinyatakan lulus dari bukti yang ada.
- `.env.example` berisi nilai contoh, sedangkan file credential nyata ditempatkan di luar repo menurut README.

## Setup Playwright MCP untuk tukang

Dokumentasi resmi [Playwright MCP](https://playwright.dev/mcp/introduction) menjelaskan server MCP terpisah dari Playwright Test. [Panduan klien Codex](https://playwright.dev/mcp/clients/other-clients) memberi perintah `codex mcp add playwright npx "@playwright/mcp@latest"` atau konfigurasi `[mcp_servers.playwright]` pada konfigurasi Codex. Tukang memeriksa lokasi konfigurasi yang berlaku pada lingkungan ini sebelum menulis, mempertahankan server MCP yang sudah ada, lalu mendaftarkan Playwright MCP dengan versi yang dicatat/dikunci jika didukung. Browser dapat diunduh saat penggunaan pertama menurut [panduan instalasi](https://playwright.dev/mcp/installation).

Setelah setup, buka sesi Codex baru pada repo ini dan buktikan `playwright` terdaftar serta satu navigasi dan snapshot terhadap halaman lokal berhasil. Laporkan tool yang muncul, versi, dan lokasi konfigurasi tanpa membocorkan credential. Jika host Codex saat ini tidak mengekspos server MCP lokal walau CLI sudah terdaftar, catat batas host secara spesifik; Playwright Test runner tetap harus berfungsi. Jangan menganggap MCP berhasil hanya dari keberadaan `playwright.config.ts`.

## Kriteria audit ulang

- Tes API memakai database test dan tidak menghentikan database development.
- Migrasi dev/test terbukti berjalan dari kondisi yang ditentukan dan aman saat diulang.
- Typecheck, lint, build, dan Playwright API lulus dengan output ringkas.
- Playwright MCP dibuktikan aktif pada sesi baru atau hambatan host dijelaskan dengan bukti.
- Kode buatan tukang bebas `any` manual; pengecualian generated dijelaskan.
- Staged diff bersih dan file credential tidak ikut commit.

## Prompt revisi siap kirim

```text
Revisi Wave 2 di branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/wave-2-handoff.md, docs/agents/coding-standards.md, dan docs/agents/wave-2-audit.md sebelum mengubah kode.

Selesaikan seluruh temuan audit:
1. Pastikan Playwright webServer dan seluruh tes API memakai DATABASE_URL_TEST, bukan database development. Tes harus gagal jelas jika URL test tidak tersedia.
2. Ubah tes kegagalan koneksi agar tidak menghentikan PostgreSQL development. Gunakan lingkungan/service test yang benar-benar terisolasi atau strategi kegagalan terkontrol yang aman. Pastikan cleanup tetap jelas jika tes terhenti.
3. Selaraskan owner database test pada init script dengan POSTGRES_USER, atau tetapkan serta validasi nama user lokal secara eksplisit.
4. Buktikan migrasi dari database kosong dan pengulangan migrasi pada database development dan test. Kirim output ringkas dan exit status tanpa password/URL yang berisi credential.
5. Setup Playwright MCP untuk Codex mengikuti https://playwright.dev/mcp/introduction dan https://playwright.dev/mcp/clients/other-clients. Pertahankan konfigurasi MCP lain. Verifikasi pada sesi Codex baru bahwa tool Playwright tersedia dan navigasi/snapshot halaman lokal berhasil. Laporkan lokasi konfigurasi, versi, dan bukti; jika host tidak mengeksposnya, jelaskan hambatan spesifik.
6. Terapkan aturan baru: jangan mendefinisikan any/as any dalam kode buatan aplikasi atau tes. Gunakan tipe sesuai bentuk data; gunakan unknown + validasi/type guard untuk input eksternal. Jangan edit src/routeTree.gen.ts secara manual; jelaskan any yang berasal dari generator bila tidak ada opsi resmi untuk menghilangkannya.

Jalankan typecheck, lint, build, dan tes Playwright API yang aman terhadap database test. Periksa staged diff untuk whitespace dan credential. Kirim laporan file berubah, hasil seluruh pemeriksaan, bukti isolasi database, status MCP, dan git diff/status. Jangan mulai Wave 3, jangan commit atau push. Mandor akan audit ulang dan membuat commit jika lulus.
```

## Audit ulang final — lulus, 2 Desember 2026

Temuan awal sudah diperbaiki. `playwright.config.ts` mewajibkan `DATABASE_URL_TEST` dan memberikannya sebagai koneksi server tes; skenario kegagalan memakai server kedua dengan URL koneksi yang sengaja tidak tersedia. Tes tidak lagi menghentikan service PostgreSQL development. Script init test database sekarang menggunakan `POSTGRES_USER` dari lingkungan.

Mandor menjalankan `bun run typecheck`, `bun run lint`, `bun run build`, dan `bun run test:api`; semuanya lulus, dengan 2 tes API lulus. Migrasi development dan test dapat dijalankan ulang. Audit juga membuat database sementara yang kosong, menjalankan migrasi dua kali, lalu menghapus database sementara itu; keduanya berhasil. Tidak ada `any` manual pada file aplikasi/tes yang diperiksa. `as any` pada `src/routeTree.gen.ts` berasal dari generator framework dan tetap dicatat sebagai pengecualian generated.

Playwright MCP kini muncul sebagai tool pada sesi ini. Mandor berhasil menggunakan `browser_navigate` dan `browser_snapshot` terhadap beranda lokal. Satu error konsol yang terlihat berasal dari `favicon.ico` yang belum tersedia pada placeholder Wave 1; ini tidak menghambat fondasi database Wave 2 dan perlu diperbaiki saat halaman publik dibangun.

**Keputusan: Wave 2 lulus dan siap di-commit.** Sebelum commit, periksa staged diff termasuk file baru, credential, dan perubahan `.gitignore`. Prompt revisi di atas dipertahankan sebagai riwayat audit awal, bukan instruksi aktif.

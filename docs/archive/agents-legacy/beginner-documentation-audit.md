# Audit dokumentasi untuk pembaca pemula

Tanggal: 5 Desember 2026. Branch: `codex/portfolio-rewrite`. Baseline: `812143e`. Status: **BELUM LULUS sebagai panduan belajar dari nol**. Ini audit dokumentasi, bukan audit ulang aplikasi atau penarikan status lulus Wave 9/Bruno.

## Cakupan dan cara memeriksa

- Inventaris 61 Markdown yang dilacak Git: README, CONTEXT-MAP, tujuh panduan `docs/guides/`, runbook, dan arsip keputusan/handoff/audit `docs/agents/`. Dokumen lokal yang diabaikan Git hanya dipakai sebagai konteks peran.
- Baca panduan utama dan cocokkan perintah dengan `package.json`, `.env.example`, `docker-compose.yml`, serta lokasi route, modul, tes, dan koleksi Bruno yang ada.
- Pemeriksaan tautan relatif pada Markdown terlacak: tidak ada tautan berkas yang rusak. Dua hasil otomatis pada `coder-tukang-handoff-template.md` adalah placeholder literal `relative`, bukan tautan pengguna.
- Belum menjalankan aplikasi, migrasi, tes E2E, backup/restore, atau Bruno. Temuan ini tentang keterbacaan dan konsistensi dokumen.

## Spec: apakah pemula dapat memahami dan mengikuti proyek?

### P1 — Jalur belajar dan model mental belum mendahului perintah

`README.md:3-7` langsung memakai TanStack Start, draft bilingual, dan snapshot; `CONTEXT-MAP.md:5-22` langsung memakai loader, server function, Paraglide, dan publikasi. Pembaca baru perlu lebih dulu memahami dua sisi situs (pengunjung/admin), browser–server–database–file, dan beda draft dengan halaman publik. Tambahkan orientasi 5 menit, urutan baca menurut tujuan, glosarium, dan satu cerita pengguna yang ditelusuri ke file nyata.

### P1 — Setup awal bercampur kasus khusus mesin Andri

`docs/guides/local-a-to-z.md:23-63` dan `README.md:7-37` menggabungkan salinan env dari `../portfolio-wave2.env`, jalur mesin baru, izin file, URL encoding, dan status checkout. Buat satu jalur utama portabel dari `.env.example`, dengan contoh nilai dummy, dampak tiap perintah, hasil sukses, dan perbaikan kegagalan umum. Jadikan jalur env lama sebagai catatan opsional khusus Andri. Jangan menampilkan `.env.local` nyata.

### P1 — Konsep perilaku aplikasi belum diperagakan

`docs/guides/development.md:5-43`, `workflow.md:36-59`, dan `CONTEXT-MAP.md:16-22` menyebut draft, preview, publish, snapshot, dua bahasa, route, schema, migrasi, dan auth, tetapi tidak memperlihatkan satu contoh mini **sebelum save → sesudah save draft → sesudah publish**. Gunakan data sintetis ID/EN dan file/endpoint yang ada. Analogi: draft seperti naskah di meja editor; publikasi seperti edisi yang sudah dibaca pengunjung. Lalu jelaskan padanannya di kode dan batas analogi.

### P1 — Runbook restore manual berisiko disalin tanpa konteks

`docs/runbooks/local-portfolio-backup-restore.md:14-64` memakai path placeholder, variabel `BACKUP_DIR` yang dipakai lagi pada blok restore, database scratch, dan pengalihan konfigurasi tanpa contoh verifikasi utuh. Terminal baru akan kehilangan variabel tersebut. Jelaskan prasyarat, arti/path tiap variabel, hasil yang diharapkan, langkah saat gagal, dan contoh restore scratch yang tidak menyentuh sumber. Pertahankan pasangan backup database/upload. Jangan jalankan restore nyata hanya untuk membuktikan prosa.

### P2 — Library, folder, testing, dan Bruno lebih berupa inventaris daripada tutorial

`libraries.md:5-61` dan `folders-and-config.md:5-95` mencakup banyak nama tetapi sedikit keputusan praktis “saat mengubah X, buka Y”. `testing.md:1-20` membuka dengan runner, fixture, seed, port, dan isolasi sebelum menjelaskan arti tes API/E2E/MCP. `bruno-local.md:7-12` tepat menyatakan Bruno tidak membaca route otomatis, tetapi mengandaikan pembaca tahu HTTP, cookie, status, dan environment. Tambahkan alur fitur React → route → server → Zod → Drizzle → PostgreSQL, beda Drizzle ORM/Kit, satu GET health dengan hasil 200/503, satu assertion Playwright, satu request Bruno manual, dan alasan dev/test terpisah.

### P2 — Keputusan historis terlihat seperti status terkini

`docs/agents/portfolio-master-plan.md:56-64` masih menyebut bahasa, login, publikasi, dan Docker sebagai keputusan terbuka, padahal kode/panduan telah memakai ID/EN, Better Auth email/password, snapshot, dan Docker Compose. Beberapa panduan menyatakan inventaris per 4 Desember 2026. Beri label **status saat ini** versus **catatan saat ditulis**, dan indeks arsip wave. Jangan tulis ulang hasil audit historis. Motion dan konten personal yang belum final tetap terbuka.

## Standards: mutu dokumentasi

Pertahankan pemisahan `andri_dev`/`andri_test`, env privat, owner-only CMS, draft/publikasi, beda UI copy Paraglide dan konten DB, Bruno manual, serta MCP versus runner. Pakai bahasa Indonesia yang sederhana; istilah Inggris dijelaskan pertama kali. Setiap analogi diikuti padanan teknis. Semua contoh mencantumkan prasyarat, dampak, hasil yang diharapkan, dan jalan pulih. Bedakan read-only dari aksi yang mengubah data/sesi. Jangan menaruh rahasia atau data pribadi nyata.

## Keputusan audit

Dokumen sekarang berguna bagi pengembang berpengalaman, tetapi **belum memenuhi tujuan baru untuk pembaca yang baru belajar pemrograman**. Tukang merevisi panduan utama; mandor audit ulang Spec dan Standards. Kode aplikasi tidak perlu diubah.

## Prompt revisi siap kirim kepada coder/tukang

Gunakan prompt lengkap pada bagian terakhir [handoff dokumentasi pemula](./beginner-documentation-handoff.md). Audit ini adalah daftar temuan aktif. Jangan commit/push; serahkan diff serta bukti untuk audit ulang.

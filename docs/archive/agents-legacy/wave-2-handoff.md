# Wave 2 — fondasi PostgreSQL dan Drizzle

Status: instruksi tukang setelah Wave 1 lulus dan di-commit sebagai `2ac36e5`. Dibuat 2 Desember 2026. Mandor menetapkan scope dan mengaudit; tukang mengubah kode, menjalankan pemeriksaan, dan menyerahkan hasil tanpa commit.

## Tujuan

Siapkan jalur data lokal yang dapat diulang: PostgreSQL development/test, koneksi server TanStack Start melalui Drizzle ORM, serta migrasi Drizzle Kit. Wave ini belum membangun login, admin, media, atau konten portfolio. Keputusan schema konten yang masih terbuka tidak dipaksa masuk ke wave ini.

## Keputusan implementasi

- Gunakan Docker Compose untuk PostgreSQL lokal agar setup dapat diulang. Jika Docker tidak tersedia di mesin Andri, laporkan hambatan dan sediakan instruksi PostgreSQL lokal yang setara; jangan mengubah database produksi.
- Pisahkan database development dan test. Kedua URL berasal dari variabel lingkungan server. `.env.example` berisi nama dan contoh nonrahasia; `.env` nyata diabaikan Git.
- Pilih driver PostgreSQL yang didukung Drizzle dan runtime lokal yang dipakai, lalu jelaskan pilihan singkat di README. Jangan mengirim `DATABASE_URL` ke browser.
- Simpan schema Drizzle dan koneksi di `src/database/` dengan penanda server yang benar menurut TanStack Start. Simpan migrasi SQL di `drizzle/` dan commit pada wave setelah audit lulus.
- Buat satu tabel kecil untuk membuktikan migrasi dan query hanya jika ada kegunaan nyata pada aplikasi. Pilihan yang disarankan: `site_settings` dengan key unik dan nilai sederhana, atau tunda tabel domain dan buktikan migrasi dengan schema minimal yang akan dipakai Wave berikutnya. Hindari model proyek/admin spekulatif sebelum aturan publikasi dan login final.
- Gunakan named arrow function untuk fungsi aplikasi, tipe jelas pada batas server, dan `try/catch` pada koneksi/migrasi atau operasi server yang perlu menerjemahkan kegagalan. Hindari catch kosong dan helper pass-through.

## Langkah tukang

1. Baca `AGENTS.md`, [rencana induk](./portfolio-master-plan.md), [arsitektur](./portfolio-architecture.md), [standar kode](./coding-standards.md), serta keputusan PostgreSQL/storage/testing pada [brief konten](./portfolio-content-brief.md).
2. Pastikan status Git hanya memuat perubahan `.gitignore` pengguna sebelum mulai. Jangan stage atau mengubah perubahan itu tanpa alasan yang jelas.
3. Siapkan PostgreSQL lokal dan database test terpisah. Sediakan perintah start/stop dan pengecekan koneksi dalam README. Password contoh hanya untuk lokal; data rahasia tidak masuk repo.
4. Pasang Drizzle ORM dan Drizzle Kit melalui Bun, pilih driver, siapkan konfigurasi migrasi, dan hasilkan migrasi pertama. Tinjau SQL yang dibuat. Jangan menggunakan `push` langsung sebagai alur permanen migrasi.
5. Buktikan koneksi/query melalui mekanisme server TanStack Start yang nyata, tanpa mengekspos URL database atau query internal pada client bundle. Endpoint health lokal boleh dibuat jika membantu pembuktian, dengan respons aman dan tanpa detail credential.
6. Verifikasi install frozen, migrasi dari database kosong, migrasi ulang yang tidak merusak data, koneksi dev dan test, typecheck, lint, build, serta dev server. Tes Playwright ditambahkan bila ada endpoint atau perilaku aplikasi yang dapat diuji; gunakan database test.
7. Serahkan laporan berisi file berubah, keputusan driver/schema, perintah dan hasil pemeriksaan, status Git, serta risiko/keputusan yang masih terbuka. Berhenti sebelum Wave 3 dan jangan commit/push.

## Kriteria audit

- Development dan test memakai database berbeda; keduanya dapat dibuat dari setup lokal yang terdokumentasi.
- Migrasi tersimpan sebagai file dan dapat dijalankan dari database kosong serta ulang tanpa perubahan tak terduga.
- Kode database hanya berjalan di server; credential tidak masuk source, client bundle, atau respons publik.
- Implementasi mengikuti standar functional programming dan error handling yang disepakati.
- Typecheck, lint, build, serta pemeriksaan koneksi/migrasi lulus dengan bukti aktual. Jika endpoint dibuat, tes Playwright API mencakup respons sukses dan kegagalan koneksi yang aman.
- Perubahan `.gitignore` pengguna dipertahankan. Tidak ada fitur admin, desain, atau motion yang masuk scope Wave 2.

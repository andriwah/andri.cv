# Handoff tukang — reset source dan inisialisasi TanStack Start

Status: instruksi untuk tukang. Mandor hanya menulis Markdown. Diperbarui 2 Desember 2026.

## Kondisi awal

Branch `codex/portfolio-rewrite` sudah ada. Branch ini dibuat mandor sebelum Andri menegaskan ulang batas peran; tukang tidak perlu membuat branch kedua. Pemeriksaan terakhir menunjukkan `.gitignore` modified dan `docs/` untracked. Pertahankan semua perubahan tersebut. Mandor belum menghapus source, menjalankan scaffold, menginstal dependency proyek, atau mengubah konfigurasi aplikasi.

Baca [rencana induk](./portfolio-master-plan.md), [arsitektur](./portfolio-architecture.md), [brief konten](./portfolio-content-brief.md), [brief desain](./portfolio-design-brief.md), `AGENTS.md`, `RTK.md`, serta `docs/agents/tooling.md` sebelum bekerja. Rencana induk membedakan keputusan yang sudah disetujui dari detail yang masih terbuka.

## Target pekerjaan pertama

Ganti fondasi Vite SPA lama dengan scaffold minimal TanStack Start + React + TypeScript menggunakan Bun. Tahap ini membuktikan setup framework dan struktur awal. Jangan menerbitkan halaman portfolio dengan copy atau visual yang belum disetujui sebagai final.

## Langkah kerja

1. Catat baseline branch, status Git, file tracked/untracked/ignored yang relevan, dan perubahan `.gitignore`. Selesai ketika setiap file yang akan dihapus atau ditimpa terdaftar jelas.
2. Buat scaffold resmi TanStack Start di direktori sementara atau checkout terisolasi dengan Bun sebagai package manager. Pilih template minimal, tanpa demo yang tidak dibutuhkan. Periksa versi serta kompatibilitas aktual sebelum dipindahkan ke repo. Selesai ketika scaffold sementara dapat dijalankan dan dibangun.
3. Hapus source **aplikasi lama** yang digantikan: `src/` Vite SPA, `index.html`, `vite.config.ts`, dan konfigurasi/dependency khusus Vite yang tidak dipakai fondasi baru. Hapus `public/vite.svg` dan aset demo React. Review setiap file konfigurasi sebelum menghapusnya; pertahankan bagian yang masih relevan dengan TanStack Start. Selesai ketika tidak ada import atau script yang merujuk entry lama.
4. Pindahkan fondasi baru secara selektif. Pertahankan `AGENTS.md`, `RTK.md`, `docs/`, `scripts/rtk`, `scripts/te`, `scripts/te-hook`, `scripts/configure-agent-hooks.py`, `.agents/skills/`, `.codex/`, `.tools/`, dan perubahan `.gitignore` milik pengguna. Periksa workflow `.github/workflows/vercel-deploy.yml`; karena target hosting sekarang VPS, jangan biarkan workflow itu mendeploy otomatis secara salah. Jelaskan apakah dinonaktifkan atau diganti pada tahap berikutnya.
5. Gunakan satu lockfile Bun untuk aplikasi. Hapus `pnpm-lock.yaml` hanya setelah dependency Bun berhasil terpasang dan install dari lockfile lolos. Catat versi Bun di dokumentasi setup.
6. Siapkan struktur modul sesuai [arsitektur](./portfolio-architecture.md) berdasarkan kebutuhan nyata; jangan membuat puluhan folder kosong. Pasang library yang sudah disetujui saat fitur pemakainya mulai dibangun. Fondasi awal cukup membuktikan TanStack Start, TypeScript, Tailwind/CSS, serta jalur migrasi menuju PostgreSQL/Drizzle.
7. Jalankan lint, typecheck, build, dan dev server pada fondasi baru. Catat hasil dan masalah. Tes Playwright ditambahkan saat ada perilaku fitur yang dapat diuji; jangan menulis tes yang hanya menyalin struktur scaffold.
8. Perbarui README dan dokumen arsitektur jika hasil implementasi berbeda dari rencana. Laporkan file yang dihapus, file baru, hasil pemeriksaan, dan keputusan yang masih perlu Andri sepakati.

## Batas penting

- Fokus lokal. Tidak ada pembelian VPS, provisioning, atau deployment.
- Tidak menghapus isi repo secara menyeluruh atau menjalankan pembersihan Git yang menghilangkan file untracked/ignored. Source lama yang dihapus tetap dapat ditinjau lewat riwayat branch.
- Konten personal harus mengikuti fakta terverifikasi. Desain final, bahasa utama, metode login, dan materi proyek masih perlu disepakati; jangan mengisi celah dengan data karangan.
- Admin privat, storage filesystem, SEO, dan motion mengikuti rencana induk. Motion tetap tahap terakhir.
- Gunakan `./scripts/rtk` untuk perintah yang didukung, sesuai `AGENTS.md`; gunakan bypass hanya saat output ringkas tidak cukup.

## Kriteria selesai tahap pertama

- Branch tetap `codex/portfolio-rewrite`.
- Aplikasi berjalan sebagai TanStack Start dan memakai Bun lockfile; entry Vite SPA lama sudah tidak dipakai.
- Tooling agent, dokumen, dan perubahan pengguna tetap utuh.
- Dev server, typecheck, lint, dan build lulus atau kegagalan spesifik dilaporkan.
- Belum ada klaim bahwa portfolio, admin, database, dan desain sudah selesai hanya karena scaffold berhasil.

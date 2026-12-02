# Audit Wave 1 — fondasi TanStack Start

Tanggal: 2 Desember 2026. Branch: `codex/portfolio-rewrite`. Audit berdasarkan working tree saat diperiksa; belum ada commit Wave 1. Pembanding: `main`/HEAD `8ca0460` dan [handoff Wave 1](./portfolio-rewrite-handoff.md). Mandor tidak mengubah kode atau menjalankan pemeriksaan build/lint.

## Keputusan audit awal

**Revisi terbatas sebelum Wave 1 diterima.** Scaffold dasar sudah tersedia, tetapi dua syarat handoff belum terpenuhi dan satu residu package manager perlu dibersihkan. Aturan gaya kode baru ditambahkan setelah pekerjaan Wave 1; terapkan pada file scaffold yang baru dibuat saat revisi ini.

## Standards

1. `src/router.tsx`, `src/routes/__root.tsx`, dan `src/routes/index.tsx` masih memakai deklarasi `function` untuk `getRouter`, `RootDocument`, dan `Home`. Keputusan Andri sekarang meminta named arrow function; tukang ubah fungsi aplikasi tersebut atau jelaskan kebutuhan teknis jika ada pengecualian. Ini aturan baru, bukan kesalahan terhadap brief awal Wave 1. Lihat [standar kode](./coding-standards.md).
2. `package.json` masih memiliki blok `pnpm.onlyBuiltDependencies` meskipun package manager dipilih Bun. Hapus konfigurasi pnpm yang sudah tidak berlaku setelah memeriksa apakah pengaturan build dependency yang setara memang diperlukan di Bun.
3. `tsconfig.json` mencantumkan `prettier.config.js` dan `vite.config.js` pada include, sedangkan file yang ada adalah `vite.config.ts` dan tidak terlihat `prettier.config.js`. Rapikan include agar cocok dengan file aktual, lalu verifikasi typecheck. Ini kebersihan konfigurasi, bukan bukti typecheck pasti gagal.

## Spec

1. Handoff Wave 1 meminta fondasi Tailwind/CSS. `src/styles.css` hanya CSS biasa dan `package.json` belum memuat Tailwind. Tambahkan Tailwind yang kompatibel dengan versi Vite/TanStack Start yang dipakai, sambil mempertahankan CSS custom untuk desain editorial.
2. Handoff meminta hasil dev server, typecheck, lint, dan build. README mencantumkan perintahnya, tetapi tidak ada laporan hasil yang dapat diaudit pada working tree. Tukang perlu memberikan output ringkas/exit status aktual. Mandor tidak mengklaim pemeriksaan tersebut lulus hanya dari keberadaan script.
3. Penghapusan workflow Vercel sejalan dengan target VPS, tetapi perlu dicatat dalam laporan Wave 1 agar perubahan di luar source aplikasi tetap dapat ditinjau.

## Yang sudah sesuai secara statis

- Branch `codex/portfolio-rewrite` aktif; file aplikasi Vite SPA lama ditandai terhapus dan entry TanStack Start baru tersedia.
- `bun.lock` ada dan `pnpm-lock.yaml` ditandai terhapus.
- `README.md` menjelaskan setup lokal dan pemeriksaan dasar.
- `.gitignore` serta dokumen/tooling lokal tetap ada. Status modified `.gitignore` sudah ada sebelum pekerjaan tukang; audit ini tidak mengatribusikan seluruh perubahannya pada Wave 1.
- Placeholder `Welcome to TanStack Start` sesuai untuk fondasi sementara, tetapi harus diganti pada wave desain/konten.

## Arahan revisi untuk tukang

Selesaikan tiga temuan Standards dan dua temuan Spec yang belum terpenuhi, lalu laporkan hasil pemeriksaan aktual. Jangan mulai fitur admin atau motion pada revisi Wave 1. Kirim diff/status dan ringkasan file berubah untuk audit ulang. `try/catch` ditambahkan pada operasi berisiko saat fitur server/database/media dibangun; scaffold saat ini belum memerlukan pembungkus error pada setiap fungsi.

## Audit ulang — lulus, 2 Desember 2026

Revisi sudah memenuhi temuan utama:

- Tailwind CSS dan plugin Vite tersedia, stylesheet memuat `@import "tailwindcss"`.
- Blok pnpm di `package.json` sudah dihapus; `bun.lock` menjadi lockfile aplikasi.
- Include `tsconfig.json` sesuai file TypeScript saat ini.
- `getRouter`, `RootDocument`, dan `Home` memakai named arrow function.
- Workflow Vercel lama dihapus sesuai keputusan target VPS; workflow tersebut sebelumnya menjalankan pnpm dan deploy otomatis ke Vercel.

Pemeriksaan yang dijalankan mandor untuk audit: `bun run typecheck` lulus, `bun run lint` lulus, `bun run build` lulus untuk client dan server, dev server aktif pada port 3000 dan merespons HTTP 200, serta `git diff --check` bersih. Tidak ada file `.env` noncontoh yang ditemukan. Ini memverifikasi fondasi; fitur portfolio/admin belum ada dan belum dinilai.

Keputusan: **Wave 1 lulus**. `.gitignore` sudah modified sebelum kerja tukang dan dipertahankan sebagai perubahan pengguna yang tidak ikut commit Wave 1. Dokumen perencanaan yang dibuat mandor dapat di-commit terpisah dari source scaffold agar riwayat jelas.

### Pemeriksaan staging sebelum commit

Saat file source baru di-stage, `git diff --cached --check` menemukan `src/styles.css:17: new blank line at EOF`. Temuan ini tidak terlihat pada `git diff --check` sebelumnya karena file tersebut masih untracked. Oleh karena itu keputusan lulus di atas **ditangguhkan untuk commit source** sampai tukang menghapus baris kosong berlebih dan pemeriksaan staged diff bersih. Mandor tidak mengedit source. Commit dokumentasi rencana/audit sudah dibuat terpisah (`515f15d`); file source Wave 1 belum di-commit. Perubahan `.gitignore` pengguna tetap tidak di-stage.

### Audit final

Tukang sudah menghapus baris kosong berlebih di akhir `src/styles.css`. Pemeriksaan `git diff --cached --check` kini lulus setelah seluruh source Wave 1 di-stage. Tidak ada perubahan perilaku sejak typecheck, lint, build, dan dev server lulus pada audit ulang. **Wave 1 diterima untuk commit.** Perubahan `.gitignore` yang sudah ada sebelumnya tetap tidak ikut commit.

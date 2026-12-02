# Audit Wave 3 — autentikasi admin privat

Tanggal: 2 Desember 2026. Status: **lulus setelah revisi; siap commit**. Pembanding: commit Wave 2 `062262d`, [handoff Wave 3](./wave-3-handoff.md), dan [standar kode](./coding-standards.md). Audit atas working tree; mandor tidak mengubah kode aplikasi.

## Audit ulang final

- Provisioning dan recovery kini memakai `requireLocalDatabaseUrl` yang menolak host selain loopback, port selain 5432, database selain `andri_dev`, dan opsi URL tambahan. Tes proses provisioning membuktikan URL remote ditolak sebelum prompt atau koneksi database.
- Recovery memakai prompt password tersembunyi, memvalidasi akun berdasarkan `OWNER_USER_ID`, memakai hash konfigurasi Better Auth, lalu mengganti credential dan menghapus semua sesi pemilik dalam satu transaksi. Tes pada `andri_test` membuktikan password lama gagal, password baru berhasil, sesi lama ditolak, dan data portofolio tetap ada. README menjelaskan prosedur lokal.
- `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, dan `bun run test:api` lulus; Playwright: 7/7. Tidak ditemukan `any` manual di kode Wave 3 yang diperiksa.
- `bun run check` (Prettier) masih gagal pada 41 file, termasuk file lama dari Wave 1/2. Handoff Wave 3 mensyaratkan lint, bukan pemeriksaan Prettier; rapikan kebijakan format secara tersendiri agar perubahan format massal tidak bercampur dengan fitur auth.

Keputusan: dua temuan penghalang di bawah telah diselesaikan. Wave 3 boleh di-commit oleh mandor.

## Standards

1. `scripts/auth/provision-owner.ts` mengklaim provisioning dibatasi pada database development lokal, tetapi `requireDevelopmentDatabase()` hanya memeriksa pathname URL `/andri_dev`. Database jarak jauh dengan nama tersebut tetap diterima. Validasi host lokal secara eksplisit (misalnya loopback yang disepakati) atau ubah klaim dan mekanisme agar operasi tidak dapat diarahkan ke database lain tanpa langkah sadar. Ini penting karena skrip membuat akun dan akan dipakai untuk kredensial pemilik.
2. Fungsi aplikasi baru yang diperiksa menggunakan named arrow function dan tidak mendefinisikan `any` manual. Kode server mengembalikan respons generik saat sesi/DB gagal. Tidak ada temuan lain yang menghalangi pada standar penulisan.

## Spec

1. [Handoff Wave 3](./wave-3-handoff.md) meminta prosedur pemulihan akses lokal yang terdokumentasi tanpa mengekspos password. README hanya menjelaskan pembuatan pemilik pertama; setelah pemilik ada, skrip provisioning mengembalikan ID lama dan tidak dapat mengganti password. Tukang perlu menyediakan serta menguji prosedur pemulihan lokal yang mempertahankan data, menangani sesi lama, dan tidak membuka registrasi publik. Jangan meminta password asli Andri atau menulisnya pada argumen CLI/log.
2. Setup login privat, signup publik yang ditolak, otorisasi ID pemilik di route dan endpoint langsung, serta akun nonpemilik yang ditolak sudah terbukti oleh tes. TanStack Form/shadcn belum dipasang; handoff menyatakannya kondisional untuk login sederhana, jadi ini bukan temuan penghalang. Pertahankan keputusan ini sampai form admin yang lebih kompleks memerlukannya.

## Verifikasi yang lulus

- `bun run typecheck`, `bun run lint`, `bun run build` lulus.
- `bun run test:api` lulus: 6 tes, mencakup akses anonim, login/logout pemilik, sesi nonpemilik, signup yang ditolak, kredensial salah, dan health route.
- Migrasi test dapat dijalankan ulang. Kode client bundle memuat string nama env dari dependency Better Auth, tetapi nilai secret aktual tidak terlihat pada pemeriksaan; jangan menganggap nama env saja sebagai kebocoran secret.
- Tidak ada `any` manual pada file auth/test yang diperiksa.

## Prompt revisi siap kirim untuk tukang

```text
Revisi Wave 3 di branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/wave-3-handoff.md, docs/agents/coding-standards.md, dan docs/agents/wave-3-audit.md.

Perbaiki dua temuan audit:
1. Skrip provisioning akun pemilik harus benar-benar terbatas pada database development lokal. Saat ini hanya pathname /andri_dev yang diperiksa; URL database remote bernama sama masih lolos. Validasi host/port dan target sesuai lingkungan lokal yang disepakati, dengan pesan gagal yang aman. Tambahkan pengujian bermakna untuk kasus URL remote.
2. Sediakan prosedur pemulihan akses lokal yang aman ketika pemilik lupa password. Prosedur harus mempertahankan data portfolio, menutup sesi lama, tidak membuka signup publik, dan tidak menaruh password di argumen CLI, log, history shell, atau repo. Dokumentasikan di README dan buktikan dengan tes yang relevan pada database test. Jangan memakai reset seluruh database sebagai solusi default.

Jalankan ulang typecheck, lint, build, migrasi test, serta tes Playwright API/E2E yang relevan. Laporkan file berubah, bukti dua perbaikan, hasil pemeriksaan, dan git diff/status. Jangan mulai editor CMS, media, atau motion. Jangan commit/push; mandor akan audit ulang dan membuat commit bila lulus.
```

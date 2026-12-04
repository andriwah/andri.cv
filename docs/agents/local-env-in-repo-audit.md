# Audit — env lokal di root repo

Tanggal: 4 Desember 2026 · Branch: `codex/portfolio-rewrite` · Baseline: `4dc3975` · Status: **LULUS**.

Mandat: [handoff pemindahan env](local-env-in-repo-handoff.md). Serah terima: [handoff tukang](local-env-in-repo-tukang-handoff.md). Audit membandingkan seluruh diff sejak baseline dan file untracked, lalu memeriksa keamanan file lokal serta perintah yang berubah. Tidak ada perubahan fitur portfolio yang diminta dalam scope ini.

## Spec

- `.env.local` berada di root repo, mode `0600`, dan `git check-ignore -v .env.local` menunjuk `/.env.local`. File eksternal lama tetap ada; `cmp -s` membuktikan salinan identik tanpa menampilkan rahasia. `.env.local` tidak muncul dalam daftar file untracked yang dapat di-stage.
- `package.json`, test runner, verifikasi restore, dan pesan error Playwright memakai `.env.local`. Pencarian path lama pada script/config/panduan aktif hanya menemukan dua perintah **salin satu kali** di README dan panduan lokal, bukan perintah runtime. `.env.example` tetap template placeholder.
- Dokumentasi aktif menjelaskan setup mesin ini dan mesin baru, Compose langsung, migrasi, provision owner, dan operasi lokal. `OWNER_USER_ID` masih langkah manual Andri; tukang tidak membuat akun atau password.
- Docker Compose melaporkan PostgreSQL sehat pada `127.0.0.1:5432`. Handoff tukang menunjukkan volume `andricv_postgres_data` tetap dipakai setelah container direkreasi. Mandor menjalankan `bun run dev --host 127.0.0.1` dan menerima HTTP 200 `{"status":"ok","database":"connected"}` dari `/api/health`, lalu menghentikan server.
- Runner Playwright tetap memaksa `DATABASE_URL_DEV` ke database test untuk child; tes baru mengassert precedence environment eksplisit terhadap env file, dan suite lengkap 27/27 lulus. Verifikasi restore scratch lulus dengan HTML terbit dan byte gambar sebelum/sesudah restart.

## Standards

- Perubahan source terbatas pada path env, pesan error, dan tes guard. Tidak ada `any` baru atau pemindahan aturan bisnis; fungsi baru tetap named arrow function sesuai [standar kode](coding-standards.md).
- `.env.local` dan rahasia tidak masuk diff. `git diff --check` bersih. Perintah backup/restore serta dokumen aktif selaras dengan path baru.
- Redundansi `/.env.local` pada `.gitignore` bersifat eksplisit dan aman meski pola `.env.*` sudah ada. Tidak perlu revisi.

## Pemeriksaan mandor

| Pemeriksaan                                                                | Hasil                                                                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `bun run check`                                                            | LULUS.                                                                                            |
| `bun run typecheck`                                                        | LULUS.                                                                                            |
| `bun run lint`                                                             | LULUS.                                                                                            |
| `bun run build`                                                            | LULUS; client/server build selesai.                                                               |
| `bun run test:api`                                                         | LULUS, 27/27. Ada log `AbortError` saat tes penutupan koneksi; tes terkait dan suite tetap lulus. |
| `bun run db:verify:restore`                                                | LULUS; scratch restore, HTML, byte gambar, dan restart terverifikasi.                             |
| `bun run dev --host 127.0.0.1` + `curl /api/health`                        | LULUS; HTTP 200 dengan database connected. Dev server dihentikan setelah cek.                     |
| `git check-ignore`, `stat`, `cmp`, pencarian path lama, `git diff --check` | LULUS; tidak ada file rahasia dalam perubahan yang dapat di-stage.                                |

Migrasi dev/test dan `db:up` dijalankan oleh tukang menurut handoff; mandor memverifikasi hasil melalui tes, health route, status Compose, dan restore. `db:down` tidak dijalankan karena tidak diperlukan dan akan menghentikan database lokal Andri.

## Keputusan

Pekerjaan **lulus audit**. Stage hanya file source/config/dokumentasi yang terdaftar di diff, handoff tukang, dan audit ini; jangan stage `.env.local` atau file eksternal. Buat commit lokal rapi sesuai izin tetap Andri. Push/deploy tidak termasuk. Untuk memakai CMS secara pribadi, Andri masih perlu provision owner dan mengisi `OWNER_USER_ID` pada `.env.local`.

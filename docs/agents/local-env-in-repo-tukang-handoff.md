# Handoff tukang — env lokal di dalam repo

Tanggal: 2026-12-04 · Branch: `codex/portfolio-rewrite`
Mandat sumber: [local env in repo](local-env-in-repo-handoff.md)

## Cakupan

- Memindahkan sumber env aktif ke `.env.local` di root repo, mengunci izin file, dan memastikan Git mengabaikannya.
- Mengganti path runtime Bun, Compose, Playwright, pesan error, README, panduan, dan runbook; mempertahankan `andri_dev`/`andri_test`, upload test terpisah, owner test sintetis, dan volume PostgreSQL.
- Di luar cakupan: membuat akun/password owner, mengubah data portfolio, mengganti volume, commit, push, dan deployment.
- Penyimpangan dari rencana: `docker-compose.yml` tidak diubah karena file itu sendiri tidak memilih file env; pemanggil Compose kini menyuplai `.env.local`. `bun run db:up` membuat ulang container, tetapi volume data yang sama tetap terpasang.

## Perubahan

| File                                                                                                                                                                                                                                    | Perubahan dan alasan                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.env.local` (ignored, lokal)                                                                                                                                                                                                           | Disalin dari env eksternal yang sudah ada tanpa menimpa tujuan; byte cocok, mode `0600`. Env eksternal tetap ada. Target nonrahasia terverifikasi `/andri_dev` dan `/andri_test`; `OWNER_USER_ID` tetap belum terisi.                                   |
| `.gitignore`, `.env.example`                                                                                                                                                                                                            | Menegaskan `.env.local` diabaikan dan mengarahkan template ke file root.                                                                                                                                                                                |
| `package.json`                                                                                                                                                                                                                          | Memuat `.env.local` untuk dev/build/preview, Compose, migrasi, test, auth, dan maintenance. `db:up`/`db:down` menggunakan Compose env-file baru tanpa mengubah nama volume.                                                                             |
| `playwright.config.ts`, `scripts/auth/run-playwright.ts`, `scripts/database/verify-local-restore.ts`                                                                                                                                    | Memperbarui pesan error dan Compose ke path baru; seeder mewarisi environment proses test tanpa memuat ulang env file.                                                                                                                                  |
| `tests/auth/local-database-target.test.ts`                                                                                                                                                                                              | Memakai `.env.local` dan membuktikan Bun mempertahankan `DATABASE_URL_DEV` eksplisit ke `andri_test` saat child membaca env file.                                                                                                                       |
| `README.md`, `CONTEXT-MAP.md`, `docs/guides/development.md`, `docs/guides/folders-and-config.md`, `docs/guides/local-a-to-z.md`, `docs/guides/testing.md`, `docs/guides/workflow.md`, `docs/runbooks/local-portfolio-backup-restore.md` | Memperbarui urutan setup, path runtime, Compose langsung, status file privat, dan prosedur operasional. README menempatkan quick start sebelum requirements. Instruksi lama hanya muncul sebagai sumber salinan satu kali pada checkout yang sudah ada. |
| `docs/agents/local-env-in-repo-tukang-handoff.md`                                                                                                                                                                                       | Handoff bukti ini untuk audit mandor.                                                                                                                                                                                                                   |

## Bukti kriteria dan temuan audit

| Kriteria                                                    | Bukti                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File aktif ada di repo, mode aman, ignored, tidak ikut diff | `stat -c '%a' .env.local` menghasilkan `600`; `git check-ignore -v .env.local` cocok dengan `/.env.local`; `git status --short --ignored` menunjukkan `!! .env.local`. File tidak staged atau tracked.                                                                                                                            |
| File eksternal tidak ditimpa/dihapus                        | `cmp -s ../portfolio-wave2.env .env.local` lulus; source lama tetap ada. Hanya nama kunci dan target DB yang diperiksa, tanpa mencetak secret.                                                                                                                                                                                    |
| Target development/test tetap terpisah                      | Query baca melalui `DATABASE_URL_DEV` dan `DATABASE_URL_TEST` menghasilkan `andri_dev` dan `andri_test`. `bun run db:migrate` dan `bun run db:migrate:test` keduanya selesai sukses.                                                                                                                                              |
| Child test tidak kembali ke database development            | Tes di `tests/auth/local-database-target.test.ts` menjalankan Bun dengan `.env.local` sambil memberi process env eksplisit ke `andri_test`, lalu mengassert path `/andri_test`. `test:api` lulus 27/27; `tests/api/health.spec.ts` dan suite berjalan dengan environment `DATABASE_URL_DEV` yang dipaksa ke URL test oleh runner. |
| Database/upload scratch cleanup                             | `bun run db:verify:restore` lulus: dump database dan upload sintetis dipulihkan ke scratch, halaman terbit dan byte gambar lolos sebelum/sesudah restart, lalu skrip menghapus scratch yang dibuatnya.                                                                                                                            |
| PostgreSQL/volume dipertahankan                             | `bun run db:up` memakai `.env.local`; Compose menunjukkan service healthy pada `127.0.0.1:5432`. Container direkreasi, tetapi mount tetap `andricv_postgres_data -> /var/lib/postgresql/data`, dengan waktu pembuatan volume `2026-12-02T13:10:58+07:00`. Tidak menjalankan `db:down` atau `down -v`.                             |
| Server dan health route                                     | `bun run dev --host 127.0.0.1` mulai pada port 3000; `curl --fail ... http://127.0.0.1:3000/api/health` menghasilkan HTTP 200 dengan status database connected. Server dihentikan sebelum tes Playwright agar port 3000–3003 bebas.                                                                                               |
| Pencarian path lama                                         | Tidak ada `../portfolio-wave2.env` pada `package.json`, script, test, konfigurasi Playwright/Docker, atau `.env.example`. README dan panduan A–Z menyebutnya hanya sebagai **sumber salinan transisi satu kali**; tidak ada command runtime yang membacanya. Handoff mandor lama dipertahankan sebagai rekam keputusan.           |

## Pemeriksaan

| Perintah                                                                                                                                  | Hasil aktual                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `git check-ignore -v .env.local`                                                                                                          | LULUS · exit 0 · `.gitignore:59:/.env.local`.                                                                                             |
| `stat -c '%a' .env.local`                                                                                                                 | LULUS · exit 0 · mode `600`, owner lokal `andriwah`.                                                                                      |
| `cmp -s ../portfolio-wave2.env .env.local`                                                                                                | LULUS · exit 0 · salinan byte identik; tidak mengeluarkan isi.                                                                            |
| `bun run db:up`                                                                                                                           | LULUS · exit 0 · container sehat; volume `andricv_postgres_data` tetap digunakan.                                                         |
| `bun run db:migrate`                                                                                                                      | LULUS · exit 0 · migrasi pada database development berhasil.                                                                              |
| `bun run db:migrate:test`                                                                                                                 | LULUS · exit 0 · migrasi pada database test berhasil.                                                                                     |
| Query `current_database()` untuk kedua URL                                                                                                | LULUS · exit 0 · `DATABASE_URL_DEV=andri_dev`, `DATABASE_URL_TEST=andri_test`.                                                            |
| `bun run dev --host 127.0.0.1` + `curl --fail --silent --show-error --write-out '\nHTTP %{http_code}\n' http://127.0.0.1:3000/api/health` | LULUS · server siap; HTTP 200, `{"status":"ok","database":"connected"}`.                                                                  |
| `bun run check`                                                                                                                           | LULUS · exit 0 setelah Prettier merapikan dokumen yang disentuh. Pemeriksaan awal menemukan format berbeda; tidak ada perubahan perilaku. |
| `bun run typecheck`                                                                                                                       | LULUS · exit 0.                                                                                                                           |
| `bun run lint`                                                                                                                            | LULUS · exit 0.                                                                                                                           |
| `bun run build`                                                                                                                           | LULUS · exit 0 · client dan server build selesai.                                                                                         |
| `bun run test:api`                                                                                                                        | LULUS · exit 0 · 27/27 tes Playwright; tes target lokal dan precedence berjalan sebelum suite.                                            |
| `bun run db:verify:restore`                                                                                                               | LULUS · exit 0 · scratch restore dan restart terverifikasi.                                                                               |
| `git diff --check`                                                                                                                        | LULUS · exit 0 pada pemeriksaan akhir setelah handoff disimpan.                                                                           |

Jangan sertakan credential, password, atau URL koneksi yang memuat rahasia.

## Keputusan teknis

- `.env.local` disalin sebagai file baru dengan mode `0600`; file eksternal lama tetap menjadi cadangan dan tidak dihapus.
- Script yang membutuhkan konfigurasi memuat `.env.local` secara eksplisit. `db:down` diarahkan ke file yang sama tetapi tidak dijalankan karena tidak perlu menghentikan database untuk verifikasi.
- Runner mengirim environment test ke proses seeder tanpa argumen `--env-file` tambahan. Tes precedence membuktikan process env eksplisit lebih diutamakan daripada file env Bun.
- Untuk perintah Docker Compose manual, dokumentasi menggunakan `docker compose --env-file .env.local ...`. Definisi service dan named volume tidak diubah.
- `OWNER_USER_ID` tidak diisi dan provisioning/recovery tidak dijalankan; setup tetap menunggu tindakan Andri.

## Screenshot

- Desktop: tidak diminta.
- Mobile: tidak diminta.

## Status akhir

- Hal yang masih terbuka: Andri dapat mengisi `OWNER_USER_ID` setelah provisioning owner lokal melalui prosedur terdokumentasi. Tidak ada pekerjaan lain dalam scope ini.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`:

  ```text
  ## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 5]
   M .env.example
   M .gitignore
   M CONTEXT-MAP.md
   M README.md
   M docs/guides/development.md
   M docs/guides/folders-and-config.md
   M docs/guides/local-a-to-z.md
   M docs/guides/testing.md
   M docs/guides/workflow.md
   M docs/runbooks/local-portfolio-backup-restore.md
   M package.json
   M playwright.config.ts
   M scripts/auth/run-playwright.ts
   M scripts/database/verify-local-restore.ts
   M tests/auth/local-database-target.test.ts
  ?? docs/agents/local-env-in-repo-tukang-handoff.md
  ```

  `git status --short --ignored` juga menunjukkan `!! .env.local`; file itu tidak masuk diff.

- `git diff --check`: exit 0 setelah handoff disimpan.
- Siap untuk audit mandor. Berhenti di wave ini; tidak commit, push, atau deployment.

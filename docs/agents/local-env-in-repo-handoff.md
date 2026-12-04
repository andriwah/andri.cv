# Handoff — env lokal di dalam repo

Status: arahan revisi setup lokal setelah pertanyaan Andri, 4 Desember 2026. Branch saat penulisan: `codex/portfolio-rewrite`. Baseline: `7a5f618`. **Tukang belum mengeksekusi.** Mandor hanya menyiapkan keputusan, kriteria, dan prompt; tukang mengubah konfigurasi/kode.

## Masalah dan keputusan

Andri mengharapkan env lokal berada di folder proyek `andri.cv`, sedangkan setup saat ini menyimpan file aktif di `/home/andriwah/craft/portfolio-wave2.env` (`../portfolio-wave2.env` dari root repo). Docker PostgreSQL saat diperiksa sehat di `127.0.0.1:5432`; web port 3000 belum berjalan. Env eksternal berisi kredensial/URL/secret, tetapi `OWNER_USER_ID` belum terisi. Jangan cetak atau menyalin nilai rahasia ke laporan.

**Keputusan:** file aktif lokal menjadi `andri.cv/.env.local`, tetap diabaikan Git. `.env.example` tetap template aman yang dilacak. Ubah seluruh entrypoint dan dokumentasi supaya tidak lagi mengharuskan file di folder induk. Nama `.env.local` berlaku untuk development/test lokal dalam repo ini; deploy VPS adalah pekerjaan terpisah.

Alasannya praktis: pengguna dapat melihat satu lokasi konfigurasi di root proyek, menjalankan Docker/Bun dari root yang sama, dan mengikuti instruksi tanpa mencari folder induk. Menaruh file di dalam repo aman untuk workflow ini selama `.gitignore`, izin file, serta pemeriksaan staging dijaga. Jangan menganggap `.gitignore` sebagai pengganti pemeriksaan diff sebelum commit.

## Scope tukang

1. Salin **secara aman** env eksternal yang ada ke `.env.local` tanpa menimpa `.env.local` jika sudah ada. Pertahankan file eksternal sampai setup baru lulus; jangan memindahkan/menghapusnya otomatis. Set mode `0600`. Jika file tujuan sudah ada, bandingkan **nama kunci dan target nonrahasia saja** dan pilih nilai yang benar tanpa mencetak secret. Jangan menaruh credential di argumen shell, log, screenshot, handoff, atau commit. Jika file env dengan nama lain muncul sementara di root repo, perlakukan sebagai data user, jangan stage, dan periksa statusnya sebelum memilih sumber salinan.
2. Pastikan `.gitignore` mengecualikan `.env.local`, dan bukti `git check-ignore -v .env.local` berhasil. `.env.example` tetap berisi placeholder, dengan komentar `cp .env.example .env.local` untuk mesin baru. `OWNER_USER_ID` pada file aktif tetap menunggu provision/manual input; jangan membuat password akun sendiri.
3. Ganti semua path `../portfolio-wave2.env` yang dipakai runtime, Docker, migrasi, auth, test runner, serta verifikasi restore menjadi `.env.local` dari root repo. Audit `package.json`, `scripts/auth/run-playwright.ts`, `scripts/database/verify-local-restore.ts`, dan pesan error `playwright.config.ts`; cari semua referensi lain dengan `rg`. Perhatikan pemanggilan proses anak: env test yang sudah dipaksa ke `andri_test` **tidak boleh tertimpa** ketika child memuat `.env.local`. Pertahankan guard pemisahan `DATABASE_URL_DEV`/`DATABASE_URL_TEST`, `UPLOAD_DIR_DEV`/`UPLOAD_DIR_TEST`, dan akun test sintetis. Jika konflik precedence muncul, sesuaikan jalur child agar env test eksplisit menang; buktikan dengan tes.
4. Perbarui README, `docs/guides/*`, runbook backup/restore, dan dokumen operasional aktif yang masih mengajarkan path lama. Handoff/audit wave historis boleh tetap sebagai rekam jejak; beri penjelasan bahwa instruksi terbaru ada di panduan aktif. Letakkan urutan cepat di awal README: buat `.env.local` bila belum ada, isi placeholder, `bun run db:up`, migrasi dev/test, provision owner jika perlu, lalu jalankan web dengan env yang benar. Jelaskan file aktif di root proyek dan script mana yang memuatnya otomatis/eksplisit.
5. Jangan mengubah volume/database yang sudah ada, data portfolio, auth owner, atau perilaku fitur. Jangan menjalankan `docker compose down -v`, reset, atau cleanup destruktif. Jika kredensial lama sudah cocok dengan volume, pertahankan nilainya pada `.env.local`.

## Kriteria penerimaan

- `andri.cv/.env.local` ada secara lokal, mode `0600`, diabaikan Git, dan tidak masuk staged diff. File eksternal lama tetap ada sebagai cadangan sampai Andri sendiri memutuskan menghapusnya.
- Dari root repo, perintah Docker `bun run db:up`/`db:down` memakai `.env.local`. `db:up` tetap mengarah ke container/volume PostgreSQL yang sama; `db:down` hanya setelah seluruh tes jika memang diperlukan, tanpa menghapus volume.
- Migrasi dev/test, provision/recover owner, media cleanup, Playwright runner, serta verifikasi restore memakai lokasi baru. Tidak ada referensi aktif ke `../portfolio-wave2.env` pada script/config/README/panduan aktif.
- Aplikasi dapat dijalankan dengan command yang ditulis di panduan; `GET /api/health` sukses dengan DB lokal. Browser memakai `127.0.0.1` agar selaras dengan Better Auth.
- Suite test tetap hanya memakai `andri_test`; owner test ditentukan seeder dan upload test terpisah. Jangan mengisi `OWNER_USER_ID` asli ke laporan atau test fixtures.
- Dokumentasi memberi langkah pertama untuk mesin ini (env sudah ada di luar repo, salin sekali) dan mesin baru (`.env.example` → `.env.local`), termasuk perintah Docker Compose langsung sebagai alternatif script.

## Pemeriksaan dan bukti handoff

Jalankan `git status --short --ignored`, `git check-ignore -v .env.local`, pemeriksaan mode tanpa mencetak isi, `rg -n '../portfolio-wave2.env'` pada script/config/panduan aktif, `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, migrasi dev/test, health check, dan `bun run test:api` setelah port 3000–3003 bebas. Karena verifikasi restore memakai path Compose yang berubah, jalankan juga `bun run db:verify:restore`. Laporkan perintah dan hasil aktual, serta bukti bahwa test DB tidak menunjuk `andri_dev`. Jika ada pemeriksaan yang tidak dapat dijalankan, sebutkan alasannya secara spesifik. Handoff tukang memakai `docs/agents/coder-tukang-handoff-template.md`; jangan commit agar mandor dapat audit terlebih dahulu.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan handoff docs/agents/local-env-in-repo-handoff.md pada branch codex/portfolio-rewrite. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, LESSONS.md, docs/agents/coding-standards.md, dan panduan lokal yang aktif. Andri ingin file env aktif berada di root andri.cv sebagai .env.local (ignored Git), bukan lagi ../portfolio-wave2.env.

Periksa status/diff lebih dulu. Salin env eksternal yang sudah ada ke .env.local secara aman tanpa menimpa file tujuan, tanpa mencetak secret, dan pertahankan file lama. Ubah seluruh script/config/pesan error serta README, guides, runbook yang aktif agar memakai path baru. Pertahankan pemisahan andri_dev/andri_test, upload dev/test, seeding owner test, dan precedence env proses child Playwright. Jangan ubah data, volume PostgreSQL, fitur, atau akun owner; jangan down -v. OWNER_USER_ID asli belum ada, jadi jangan mengarang/membuat kredensial.

Lulus bila .env.local mode 0600 dan ignored, Docker/migrasi/web/health berfungsi dari root, tes tetap hanya menulis ke andri_test, tak ada referensi path lama di script/config/panduan aktif, dan dokumen memberikan urutan A–Z termasuk Docker Compose langsung. Jalankan check, typecheck, lint, build, migrasi dev/test, test:api, db:verify:restore, git diff --check, dan bukti keamanan env. Catat hasil aktual pada docs/agents/local-env-in-repo-tukang-handoff.md menggunakan template. Berhenti untuk audit mandor; jangan commit, push, deploy, atau menghapus env lama.
```

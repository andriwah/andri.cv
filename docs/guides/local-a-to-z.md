# Setup lokal dari nol

Panduan ini menyiapkan satu checkout bersih. Semua command dijalankan dari **root repository**. Kita memakai Docker untuk PostgreSQL, bukan untuk menjalankan web.

## 0. Apa yang akan berjalan

```text
Browser → web app :3000 → PostgreSQL :5432
                         ├─ andri_dev  (data kerja lokal)
                         └─ andri_test (data sintetis tes)
```

**Analogi:** aplikasi adalah bengkel. Web server menerima permintaan di pintu `3000`; PostgreSQL menyimpan catatan di pintu `5432`. Database dev dan test adalah dua buku berbeda. Tes boleh menulis di buku test tanpa mengubah data dev.

## 1. Prasyarat dan lokasi

- Git untuk checkout repository.
- Bun 1.4.4 pada checkout ini dan Node.js 22 atau lebih baru. Periksa `bun --version` dan `node --version`.
- Docker Engine dengan Compose. Periksa `docker --version`, `docker compose version`, dan `docker info`.
- Port lokal `5432` untuk PostgreSQL dan `3000` untuk app. Tes Playwright juga memakai port `3001`, `3002`, dan `3003`.
- Chromium diperlukan hanya untuk tes browser; pasang setelah dependency dengan `bunx playwright install chromium`.

`bun.lock` mengunci dependency proyek, bukan versi Bun yang terpasang di komputer.

## 2. Siapkan file environment pribadi

Environment adalah kumpulan nilai konfigurasi, seperti URL database dan secret login. File aktif repo ini adalah `.env.local` di root; `.gitignore` mengecualikannya dari Git.

Untuk checkout baru, buat file dari template:

```bash
if [ -e .env.local ]; then
  echo '.env.local sudah ada; dilewati agar tidak tertimpa.'
else
  (umask 077; cp --no-clobber .env.example .env.local)
fi
chmod 600 .env.local
```

Jika `.env.local` sudah ada, jangan menimpanya. Buka dengan editor lokal dan ganti placeholder. Jangan cetak isinya, menempelkannya ke chat, atau memasukkannya ke screenshot/log. `chmod 600` membatasi akses file ke akun komputer Anda; `git check-ignore .env.local` dapat memastikan Git mengabaikannya.

Jalur di atas membuat salinan hanya bila file belum ada. Kalau file `.env.local` sudah ada, script setup melewatinya; jangan menghapus env lama untuk mencoba ulang.

| Kunci dalam `.env.local` | Contoh bentuk lokal yang harus diisi                  | Gunanya                                                                           |
| ------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------------- |
| `POSTGRES_USER`          | `andri` atau nama lokal pilihan                       | Pengguna PostgreSQL di container.                                                 |
| `POSTGRES_PASSWORD`      | Password lokal yang kuat                              | Password role PostgreSQL; jangan sama dengan credential layanan lain.             |
| `POSTGRES_DB`            | `andri_dev`                                           | Database awal yang disiapkan Docker Compose. Jangan ganti nama untuk setup biasa. |
| `DATABASE_URL_DEV`       | `postgresql://USER:PASSWORD@127.0.0.1:5432/andri_dev` | Server app dan Drizzle Kit untuk database development.                            |
| `DATABASE_URL_TEST`      | URL yang sama formatnya tetapi database `/andri_test` | Tes/migrasi test; wajib berbeda dari DEV.                                         |
| `BETTER_AUTH_SECRET`     | Nilai acak minimal 32 karakter                        | Menandatangani sesi Better Auth. Simpan langsung di file privat.                  |
| `BETTER_AUTH_URL`        | `http://127.0.0.1:3000`                               | Origin auth dan cookie.                                                           |
| `OWNER_USER_ID`          | Isi setelah langkah provision owner                   | ID akun yang diizinkan sebagai pemilik.                                           |
| `UPLOAD_DIR_DEV`         | `.tools/state/uploads/dev`                            | Berkas media lokal.                                                               |
| `UPLOAD_DIR_TEST`        | `.tools/state/uploads/test`                           | Upload tes; harus terpisah dari DEV.                                              |
| `SITE_ORIGIN`            | `http://127.0.0.1:3000`                               | URL canonical/sitemap lokal.                                                      |
| `SEO_INDEXING_ENABLED`   | `false`                                               | Mencegah indexing situs lokal.                                                    |

`.env.example` adalah template resmi untuk semua kunci. Password yang memuat `@`, `:`, `/`, `#`, atau karakter khusus URL harus di-percent-encode di dalam kedua URL database; nilai `POSTGRES_PASSWORD` tetap menggunakan password aslinya.

**Khusus checkout lama Andri:** bila `.env.local` belum ada dan file lama `../portfolio-wave2.env` memang masih tersedia, Anda boleh menyalinnya sekali sebagai titik awal. Itu bukan prasyarat untuk checkout baru. Jangan menimpa `.env.local` yang sudah ada dan jangan hapus file sumber lama.

## 3. Pasang dependency

```bash
bun install --frozen-lockfile
```

`--frozen-lockfile` meminta Bun mengikuti `bun.lock` yang sudah diperiksa ke Git. Hasil yang diharapkan: dependency tersedia di `node_modules/`; folder itu generated dan tidak di-commit.

Jika install gagal, pastikan jaringan registry tersedia, versi Bun sesuai, dan lockfile tidak diedit manual. Ulangi setelah penyebab diperbaiki; jangan membuat lockfile npm/pnpm sebagai jalan pintas.

## 4. Jalankan PostgreSQL dan migrasi

```bash
bun run db:up
docker compose --env-file .env.local ps
bun run db:migrate
bun run db:migrate:test
```

`db:up` menjalankan service PostgreSQL 17 dari `docker-compose.yml`, terikat hanya ke loopback `127.0.0.1:5432`. `db:migrate` menerapkan SQL ke `andri_dev`; `db:migrate:test` mengarahkan Drizzle ke `andri_test`. Perintah kembali ke prompt, tetapi container DB tetap hidup.

Init script membuat `andri_test` saat volume PostgreSQL **baru** pertama kali dibuat. Jika setup lama tidak mempunyai database itu, pastikan service sehat lalu buat hanya database test:

```bash
docker compose --env-file .env.local exec -T postgres sh -ceu \
  'createdb --username "$POSTGRES_USER" --owner="$POSTGRES_USER" andri_test'
bun run db:migrate:test
```

Jika database sudah ada, lewati perintah `createdb` dan jalankan migrasi saja. Mengubah `POSTGRES_PASSWORD` di file env tidak otomatis mengubah password role pada volume lama; selaraskan keduanya dengan prosedur PostgreSQL dan backup yang benar.

**Jangan jalankan `docker compose down -v` atau menghapus volume `postgres_data` untuk memperbaiki error biasa.** Itu menghapus penyimpanan database lokal.

## 5. Buat akun owner lokal

Owner adalah akun yang boleh membuka CMS. Provisioning hanya untuk server PostgreSQL loopback lokal dan database `andri_dev`.

```bash
bun run auth:provision-owner
```

Script meminta email dan password melalui prompt terminal; password tidak diberikan sebagai argumen command. Setelah berhasil, salin **ID user** yang dicetak ke `OWNER_USER_ID` di `.env.local`, lalu simpan file. Jangan menyalin password atau seluruh output ke dokumen.

Restart server bila `.env.local` diubah. Jangan jalankan provisioning pada database jarak jauh atau database test. Jika owner lokal sudah dibuat, jangan membuat akun tambahan; gunakan panduan provisioning/pemulihan yang dirujuk oleh [indeks agen](../agents/README.md) bila akses hilang.

## 6. Jalankan app dan periksa koneksi

Mulai server pada satu terminal:

```bash
bun run dev --host 127.0.0.1
```

Buka `http://127.0.0.1:3000`. Untuk memeriksa koneksi database, buka alamat ini atau jalankan:

```bash
curl --fail-with-body http://127.0.0.1:3000/api/health
```

Jika sehat, output JSON-nya:

```json
{ "status": "ok", "database": "connected" }
```

Route `src/routes/api/health.ts` menjalankan `SELECT 1`; ia tidak mengembalikan password atau rincian error. Jika database tidak tersedia, status HTTP `503` dan body `{"status":"error","database":"unavailable"}` adalah jawaban aman.

Untuk membuka admin, login di `/login`, lalu gunakan `/admin/profile` atau `/admin/projects`. Database baru tidak punya konten personal atau proyek demo. Halaman kosong berarti belum ada snapshot yang diterbitkan, bukan app gagal.

### Jika pemilik lupa password lokal

`bun run auth:recover-owner` memulihkan akun yang sudah ditetapkan dalam `OWNER_USER_ID`. Script hanya menerima `DATABASE_URL_DEV` loopback ke `andri_dev`, meminta password baru dua kali lewat prompt tersembunyi, mengubah credential akun owner, dan mencabut sesi lama. Proyek, profil, dan media tidak dihapus. Password tidak menjadi argumen command atau output. Jalankan hanya bila memang memulihkan akses owner lokal; setelahnya login kembali. Kode ada di `scripts/auth/recover-owner.ts` dan operasi DB di `src/modules/auth/server/password-recovery.server.ts`.

Jika command gagal, ia hanya menulis pesan umum; periksa URL lokal, migrasi, dan `OWNER_USER_ID` tanpa menyalin nilai rahasia. Jangan membuat signup publik atau akun kedua sebagai jalan pintas.

## 7. Hentikan dengan aman

- Hentikan web server dengan `Ctrl+C` pada terminal dev.
- `bun run db:down` menghentikan container, tetapi mempertahankan volume `postgres_data`.
- Jangan hapus volume Docker atau folder `.tools/state/uploads/dev` kecuali Anda memang akan menghapus data dan sudah punya backup yang diverifikasi.

## 8. Menjalankan tes

Setelah `andri_test` dimigrasikan, install browser jika perlu lalu jalankan:

```bash
bunx playwright install chromium
bun run test:api
```

`test:api` membuat akun sintetis di `andri_test`, memulai server Playwright pada port 3000–3003, dan memisahkan upload test. Hentikan server dev terlebih dahulu karena runner tidak menggunakan server yang sudah berjalan. Lihat [panduan testing](testing.md) untuk arti tiap tes.

## 9. Pemeriksaan harian

```bash
bun run check
bun run typecheck
bun run lint
bun run build
```

`check` memeriksa format; `typecheck` mengompilasi pesan Paraglide lalu memeriksa TypeScript; `lint` menjalankan ESLint; `build` membuat bundle di `dist/`. `bun run format` mengubah format seluruh repo—jalankan hanya bila memang ingin merapikan banyak file dan siap meninjau diff. `bun run generate-routes` adalah alias `build`; keduanya juga meregenerasi route tree.

Untuk membersihkan file media yatim di development, jalankan `bun run media:cleanup-orphans --dry-run` lebih dahulu. Script hanya menerima `andri_dev`, menampilkan file yang tidak direferensikan dan berumur lebih dari 24 jam; tanpa `--dry-run` file tersebut dihapus. Backup database dan `UPLOAD_DIR_DEV` sebelum menghapus.

## 10. Jika gagal

| Gejala                                              | Yang perlu diperiksa                                                                                                                                                                     |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL_DEV is required`                      | Apakah `.env.local` ada di root dan placeholder URL sudah diganti? Jalankan command dari root repo. Jangan tampilkan isi file saat meminta bantuan.                                      |
| `docker compose ps` tidak menampilkan service sehat | Periksa Docker berjalan, port 5432 belum dipakai, dan POSTGRES user/password cocok. Jangan hapus volume sebagai percobaan pertama.                                                       |
| `andri_test` tidak ada                              | Jalankan `createdb` test saja seperti langkah 4, lalu `bun run db:migrate:test`. Pastikan target URL test berakhir `/andri_test`.                                                        |
| Health membalas `503`                               | PostgreSQL mati, URL/credential tidak cocok, atau DB belum siap. Periksa `docker compose ... ps`, lalu migrasikan setelah service sehat. Body error memang tidak memuat detail internal. |
| Login ada tetapi admin ditolak                      | Periksa `OWNER_USER_ID` cocok dengan ID hasil provisioning dan restart server setelah edit env. Server mengotorisasi ID, bukan sekadar alamat email.                                     |
| Cookie hilang setelah login                         | Gunakan origin yang sama dengan `BETTER_AUTH_URL`; jangan berganti antara `localhost` dan `127.0.0.1`.                                                                                   |
| Upload gagal                                        | Pastikan `UPLOAD_DIR_DEV` dapat ditulis dan tidak menunjuk `public/`, `src/`, atau `dist/`.                                                                                              |
| Tes gagal karena port                               | Hentikan dev/preview pada port 3000–3003; Playwright menyalakan servernya sendiri.                                                                                                       |
| Halaman tidak menunjukkan draft                     | Draft belum tentu publik. Periksa preview sebagai owner; konten baru muncul di publik setelah publish.                                                                                   |

## 11. Baca berikutnya

[Alur kerja harian](workflow.md) · [Development FE–BE](development.md) · [Testing](testing.md) · [Bruno](bruno-local.md) · [Library](libraries.md) · [Folder/config](folders-and-config.md) · [Backup/restore scratch](../runbooks/local-portfolio-backup-restore.md)

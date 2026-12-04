# Menjalankan portfolio secara lokal, dari nol

Panduan ini mengikuti script yang ada pada 4 Desember 2026. Semua perintah dijalankan dari root repo `/home/andriwah/craft/andri.cv`, kecuali jika disebut lain. Proyek fokus pada lokal; dokumen ini tidak mengatur deployment VPS.

## 0. Yang harus tersedia

1. Git dan checkout repo ini.
2. Bun **1.4.4** adalah versi yang digunakan pada checkout ini; Node.js **22+** untuk tool lokal. Periksa dengan `bun --version` dan `node --version`. `bun.lock` mengunci dependency, bukan versi executable Bun.
3. Docker Engine/Compose yang dapat dijalankan user. Periksa `docker --version`, `docker compose version`, dan `docker info`.
4. Port `127.0.0.1:5432` untuk PostgreSQL dan `127.0.0.1:3000` untuk web. Suite Playwright juga memakai `3001`–`3003`.
5. Browser Chromium untuk tes browser: `bunx playwright install chromium` setelah dependency terpasang. Pada Linux baru mungkin perlu dependency sistem tambahan yang diminta Playwright.

File aktif adalah **`.env.local` di root repo**, diabaikan Git. Semua command pada panduan ini dijalankan dari root repo agar path relatif konsisten. Di checkout Andri, file env lama di folder induk hanya menjadi sumber salinan satu kali; setelah disalin, script/runtime memakai `.env.local`.

## 1. Install dependency

```bash
bun install --frozen-lockfile
```

`--frozen-lockfile` memastikan instalasi mengikuti `bun.lock`. Jangan mengedit `src/routeTree.gen.ts` atau `src/paraglide/`; keduanya dibuat oleh tool.

## 2. Siapkan env lokal

Pada checkout Andri yang masih memiliki env lama di folder induk, salin satu kali **hanya jika `.env.local` belum ada**:

```bash
if [ ! -e .env.local ]; then
  (umask 077; set -C; cat ../portfolio-wave2.env > .env.local)
fi
chmod 600 .env.local
```

Pada mesin baru, buat file dari template tanpa rahasia:

```bash
umask 077
cp .env.example .env.local
chmod 600 .env.local
```

Jika `.env.local` sudah ada, jangan timpa. Buka melalui editor lokal dan cocokkan kunci di tabel berikut dengan `.env.example`. Jangan kirim isinya ke chat, commit, screenshot, atau log. Pastikan `stat -c '%a' .env.local` menampilkan `600`; Git mengabaikannya.

| Kunci                  | Isi untuk development lokal                                                                                  | Dipakai oleh                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| `POSTGRES_USER`        | User container, contoh `andri`.                                                                              | Docker Compose, skrip verifikasi.            |
| `POSTGRES_PASSWORD`    | Password lokal kuat. Pakai nilai yang sama dalam kedua URL database; karakter khusus di URL harus di-encode. | Docker Compose/PostgreSQL.                   |
| `POSTGRES_DB`          | **`andri_dev`** agar cocok dengan pembatasan provisioning.                                                   | Docker Compose/provisioning.                 |
| `DATABASE_URL_DEV`     | `postgresql://USER:PASSWORD@127.0.0.1:5432/andri_dev`.                                                       | App, Drizzle Kit, auth lokal, media cleanup. |
| `DATABASE_URL_TEST`    | URL dengan kredensial sama, nama database **`andri_test`**; wajib berbeda dari DEV.                          | Migrasi dan tes.                             |
| `BETTER_AUTH_SECRET`   | String acak panjang, minimal 32 karakter; contoh cara menghasilkan: `openssl rand -hex 32`.                  | Sesi Better Auth.                            |
| `BETTER_AUTH_URL`      | `http://127.0.0.1:3000`.                                                                                     | Auth dan origin cookie.                      |
| `OWNER_USER_ID`        | ID hasil langkah provision owner; kosong/belum ada sampai provision.                                         | Otorisasi semua admin.                       |
| `UPLOAD_DIR_DEV`       | Contoh `.tools/state/uploads/dev`; direktori runtime privat lokal.                                           | Media app saat development.                  |
| `UPLOAD_DIR_TEST`      | Contoh `.tools/state/uploads/test`; **berbeda** dari DEV.                                                    | Playwright/media test.                       |
| `SITE_ORIGIN`          | `http://127.0.0.1:3000`.                                                                                     | Canonical, Open Graph, sitemap.              |
| `SEO_INDEXING_ENABLED` | `false` untuk lokal.                                                                                         | Robots/meta/sitemap.                         |

Contoh lengkap dengan placeholder ada di [`.env.example`](../../.env.example). Ganti password dan secret sebelum menjalankan. Jika username/password mengandung karakter URL seperti `@`, `:`, `/`, `#`, gunakan percent encoding pada bagian URL. `POSTGRES_PASSWORD` sendiri tetap password aslinya.

**Keadaan checkout saat panduan ini ditulis:** env lama telah disalin ke `.env.local`; target URL tetap lokal `andri_dev` dan `andri_test`. `OWNER_USER_ID` belum terpasang; kedua `UPLOAD_DIR_*`, `SITE_ORIGIN`, dan `SEO_INDEXING_ENABLED` dapat ditambahkan dari `.env.example` agar konfigurasi eksplisit. Upload dan SEO punya fallback lokal dalam kode. Status ini bisa berubah setelah Anda mengedit env.

## 3. Jalankan PostgreSQL dan migrasi

```bash
bun run db:up
docker compose --env-file .env.local ps
bun run db:migrate
bun run db:migrate:test
```

`db:up` menjalankan PostgreSQL 17 di `127.0.0.1:5432`; pada **volume baru**, `docker/postgres/init-test-db.sh` membuat `andri_test`. `db:migrate` memigrasikan `andri_dev`; `db:migrate:test` memigrasikan `andri_test`. Untuk instalasi lama yang volumenya dibuat sebelum init script ini, `andri_test` mungkin belum ada. Jika migrasi test gagal karena database belum ada, buat **hanya** database test melalui container, lalu ulangi migrasi:

```bash
docker compose --env-file .env.local exec -T postgres sh -ceu 'createdb --username "$POSTGRES_USER" --owner="$POSTGRES_USER" andri_test'
bun run db:migrate:test
```

Jangan menjalankan `docker compose down -v` untuk masalah biasa karena akan menghapus volume database lokal.

Jika password env pernah diubah setelah volume PostgreSQL dibuat, variabel Compose baru **tidak mengubah** password role di volume yang sudah ada. Selaraskan password role dan env melalui PostgreSQL, atau pulihkan dari backup ke volume baru sesuai runbook; jangan hapus volume sebelum data aman.

## 4. Buat akun pemilik lokal

Lakukan hanya sekali untuk database `andri_dev` kosong:

```bash
bun run auth:provision-owner
```

Masukkan email pemilik dan password melalui prompt terminal tersembunyi. Password minimal 12 karakter menurut konfigurasi Better Auth. Script membatasi tujuan ke PostgreSQL loopback port 5432/database `andri_dev`. Setelah berhasil, script menampilkan **ID user**, bukan password. Salin ID itu ke `OWNER_USER_ID` di `.env.local`; jangan menyalin seluruh output env ke repo. Bila owner sudah ada dengan email yang sama, script mengembalikan ID lama. Registrasi publik aplikasi tetap nonaktif.

Tanpa `OWNER_USER_ID`, login mungkin mengenali akun tetapi seluruh akses admin akan ditolak sebagai non-owner. Jika lupa password lokal, jalankan `bun run auth:recover-owner` setelah ID terpasang; skrip meminta password baru dua kali dan mencabut sesi lama.

## 5. Jalankan web

```bash
bun run dev --host 127.0.0.1
```

Buka **`http://127.0.0.1:3000`**, sama persis dengan `BETTER_AUTH_URL` dan `SITE_ORIGIN`; hindari mencampur `localhost` dengan `127.0.0.1` untuk sesi/cookie. TanStack/Paraglide menangani URL bahasa: `http://127.0.0.1:3000/id` dan `/en`. Coba `http://127.0.0.1:3000/api/health`: respons sehat berarti app dapat menjangkau database. Buka `/login` untuk admin.

Pada database baru, halaman publik dapat terlihat kosong/placeholder. Itu normal sampai profil dan proyek diterbitkan dari CMS. Tidak ada seed konten pribadi otomatis; masukkan hanya konten yang telah diverifikasi.

## 6. Isi portfolio lewat CMS

1. Login di `/login`, lalu buka `/admin/profile`.
2. Isi profil, pekerjaan, pendidikan, stack, kontak, dan kedua bahasa. Simpan draft, buka preview privat, lalu publish. Field wajib publish ditentukan `src/modules/profile/schemas.ts`; pesan validasi ditampilkan di form.
3. Buka `/admin/projects`, buat proyek baru. Isi judul, ringkasan, slug, artikel Tiptap, dan metadata per bahasa. Upload cover bila perlu; simpan draft; cek preview ID dan EN; publish setelah keduanya lengkap.
4. Periksa `/id`, `/en`, daftar proyek, detail, serta tautan media. Save draft tidak mengubah halaman publik sampai publish berikutnya. Unpublish menyembunyikan proyek dari publik.

Konten UI tetap berasal dari `messages/*.json`, sedangkan isi profil/proyek tersimpan di PostgreSQL. Jangan mengisi detail kasus healthcare yang belum mendapat izin publikasi.

## 7. Pemeriksaan harian

```bash
bun run check
bun run typecheck
bun run lint
bun run build
```

`check` menjalankan Prettier dalam mode cek; `typecheck` mengompilasi pesan lalu TypeScript; `lint` menjalankan ESLint; `build` membuat hasil produksi di `dist/`. Jalankan `bun run format` hanya jika memang hendak memformat **seluruh repo** karena perintah itu memakai `prettier --write . && eslint --fix`. Untuk tes lengkap lihat [panduan testing](testing.md).

## 8. Hentikan, backup, dan rawat data

- Hentikan web dengan `Ctrl+C`; hentikan database dengan `bun run db:down`. Perintah ini mempertahankan volume sehingga data tetap ada pada start berikutnya.
- Backup database **bersama** root upload; ikuti [runbook backup/restore lokal](../runbooks/local-portfolio-backup-restore.md) sebelum migrasi besar atau perubahan storage.
- Untuk skema baru, ubah schema, `bun run db:generate`, review SQL `drizzle/`, kemudian `bun run db:migrate` dan `bun run db:migrate:test`. Jangan memakai schema push sebagai jalur migrasi proyek ini.
- `bun run media:cleanup-orphans` adalah operasi pemeliharaan media lokal; baca skrip dan ambil backup sebelum menggunakannya pada data yang ingin dipertahankan.

## 9. Semua script `package.json`

| Script                                         | Efeknya                                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `dev`                                          | Menjalankan Vite/TanStack Start port 3000; perlu env lokal.                                                            |
| `generate-routes`                              | Saat ini alias `vite build`; menghasilkan route tree sambil membangun seluruh aplikasi.                                |
| `build`, `preview`                             | Membuat build produksi lalu menyajikannya untuk inspeksi lokal. `preview` memerlukan build dan env server yang sesuai. |
| `lint`, `check`, `format`                      | ESLint, cek Prettier, dan format+fix seluruh repo.                                                                     |
| `i18n:compile`, `typecheck`                    | Kompilasi pesan Paraglide; `typecheck` melanjutkan ke `tsc --noEmit`.                                                  |
| `db:up`, `db:down`                             | Start/stop container PostgreSQL lokal; volume dipertahankan.                                                           |
| `db:generate`, `db:migrate`, `db:migrate:test` | Buat SQL migrasi; terapkan ke dev; terapkan ke test.                                                                   |
| `db:verify:projects`, `db:verify:restore`      | Verifikasi migrasi proyek dan backup/restore pada database scratch/test.                                               |
| `test:api`                                     | Seed akun sintetis di test DB, tes keamanan target DB, lalu suite Playwright API+browser.                              |
| `auth:provision-owner`, `auth:recover-owner`   | Buat akun pemilik lokal atau reset password pemilik lokal dengan prompt tersembunyi.                                   |
| `media:cleanup-orphans`                        | Pemeliharaan file media lokal yang tidak direferensikan; baca skrip dan backup terlebih dahulu.                        |

Script Bun yang membutuhkan konfigurasi (`dev`, `build`, `preview`, database, auth, media, dan test) memuat `.env.local` secara eksplisit di `package.json`. Script test mewariskan env test yang sudah dipaksa ke proses anak; nilai `DATABASE_URL_DEV` di child tetap menuju `andri_test`. Perintah Docker Compose langsung harus memakai `--env-file .env.local`. Semua script dijalankan dari root repo.

## 10. Jika gagal

| Gejala                                     | Periksa/tindakan                                                                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL_DEV is required`             | Pastikan `.env.local` ada di root repo dan jalankan `bun run dev --host 127.0.0.1`.                                                                      |
| Database connection error                  | `docker compose --env-file .env.local ps`; cek port, user/password/URL, status container, dan apakah volume memakai password lama.                       |
| `andri_test` tidak ada                     | Volume mungkin dibuat sebelum init script; buat DB test terpisah, lalu `bun run db:migrate:test`.                                                        |
| Login berhasil tetapi admin ditolak        | `OWNER_USER_ID` belum terisi atau tidak sama dengan ID hasil provision. Restart server setelah mengubah env.                                             |
| Cookie/login tidak bertahan                | Akses web memakai origin yang sama dengan `BETTER_AUTH_URL` (`127.0.0.1`, bukan campuran `localhost`).                                                   |
| Upload gagal                               | Cek izin tulis dan lokasi `UPLOAD_DIR_DEV`; jangan menunjuknya ke `public/` atau source.                                                                 |
| Playwright gagal start                     | Pastikan port 3000–3003 bebas, database test termigrasi, dan Chromium terpasang. Runner sengaja memakai server sendiri dan `reuseExistingServer: false`. |
| Halaman publik tidak menampilkan perubahan | Pastikan draft sudah **publish**, bukan hanya save; cek bahasa yang dipublikasikan.                                                                      |
| Hasil SEO lokal `noindex`                  | Diharapkan bila `SEO_INDEXING_ENABLED=false`; jangan menyalakan indexing untuk pengembangan lokal.                                                       |

## 11. Bacaan lanjutan

[Peta konteks](../../CONTEXT-MAP.md) · [Cara kerja harian](workflow.md) · [Development FE/BE](development.md) · [Testing](testing.md) · [Library](libraries.md) · [Folder dan konfigurasi](folders-and-config.md) · [Standar kode](../agents/coding-standards.md)

# Runbook backup dan restore lokal

Status: prosedur lokal untuk PostgreSQL serta upload filesystem. Bukan backup VPS atau prosedur produksi. Gunakan database development lokal dan direktori upload yang terpasang pada aplikasi. Jangan menyalin data development ke tes, screenshot, atau repo.

## Prasyarat dan batasan

- PostgreSQL Docker Compose lokal berjalan dari direktori proyek. Versi pada verifikasi Wave 8 adalah PostgreSQL 17.12 di image `postgres:17-alpine`; gunakan client dengan major version yang sama dengan server.
- `DATABASE_URL_DEV`, `POSTGRES_USER`, `POSTGRES_DB`, dan `UPLOAD_DIR_DEV` disimpan dalam file env privat `../portfolio-wave2.env` atau environment lokal yang tidak dilacak Git. Jangan mencetak file tersebut atau menaruh nilai credential di argumen command, log, manifest, atau laporan.
- Tentukan lokasi backup privat di luar repo, misalnya `/secure/backups/andri-cv/<timestamp>`. Buat direktori dengan mode `0700`, berkas dengan mode `0600`, dan pastikan disk backup terenkripsi serta tidak disinkronkan ke repo.
- Hentikan dev server, worker, atau proses admin lain selama backup agar perubahan konten dan file tidak berjalan bersamaan. Backup database dan upload sebagai satu pasangan snapshot.

## Backup

Jalankan dari root repo. Ganti placeholder lokasi dengan direktori privat yang telah disiapkan. Perintah database memakai environment yang sudah berada di dalam container; password tidak menjadi argumen proses.

```sh
set -eu
umask 077
BACKUP_DIR=/secure/backups/andri-cv/$(date -u +%Y%m%dT%H%M%SZ)
UPLOAD_ROOT=/absolute/path/configured/as/UPLOAD_DIR_DEV
mkdir -m 700 -p "$BACKUP_DIR"

docker compose --env-file ../portfolio-wave2.env exec -T postgres sh -ceu \
  'pg_dump --format=custom --no-owner --username "$POSTGRES_USER" --dbname "$POSTGRES_DB"' \
  > "$BACKUP_DIR/database.dump"
tar --create --gzip --numeric-owner --acls --xattrs \
  --file="$BACKUP_DIR/uploads.tar.gz" --directory="$UPLOAD_ROOT" .
chmod 600 "$BACKUP_DIR/database.dump" "$BACKUP_DIR/uploads.tar.gz"

{
  printf 'git='; git rev-parse HEAD
  printf 'migration_journal_sha256='; sha256sum drizzle/meta/_journal.json
  printf 'bun='; bun --version
  printf 'postgres_client='; docker compose --env-file ../portfolio-wave2.env exec -T postgres pg_dump --version
  printf 'backup_utc='; date -u +%Y-%m-%dT%H:%M:%SZ
  sha256sum "$BACKUP_DIR/database.dump" "$BACKUP_DIR/uploads.tar.gz"
} > "$BACKUP_DIR/manifest.txt"
chmod 600 "$BACKUP_DIR/manifest.txt"
```

Simpan seluruh direktori sebagai satu unit. Periksa manifest dan ukuran berkas tanpa membuka konten database. Simpan salinan terpisah pada media terenkripsi.

## Restore dan verifikasi

1. Biarkan aplikasi berhenti. Cocokkan checksum, major version PostgreSQL, dan manifest. Restore dahulu ke database scratch kosong, bukan langsung menimpa database sumber.
2. Buat nama database scratch yang unik melalui sesi `psql` ke service lokal dengan role yang sama. Jangan menyisipkan password pada command line. Contoh nama: `andri_restore_check`.

   ```sh
   docker compose --env-file ../portfolio-wave2.env exec -T postgres sh -ceu \
     'createdb --username "$POSTGRES_USER" andri_restore_check'
   docker compose --env-file ../portfolio-wave2.env exec -T postgres sh -ceu \
     'pg_restore --no-owner --exit-on-error --username "$POSTGRES_USER" --dbname andri_restore_check' \
     < "$BACKUP_DIR/database.dump"
   ```

3. Ekstrak upload ke root scratch yang baru dan kosong; jangan mengekstrak ke root aktif sebelum pemeriksaan.

   ```sh
   RESTORE_UPLOAD_ROOT=/absolute/path/to/a/new/empty/upload-root
   install -d -m 700 "$RESTORE_UPLOAD_ROOT"
   tar --extract --gzip --no-same-owner --acls --xattrs \
     --file="$BACKUP_DIR/uploads.tar.gz" --directory="$RESTORE_UPLOAD_ROOT"
   ```

4. Jalankan aplikasi lokal dengan `DATABASE_URL_DEV` yang menunjuk database scratch dan `UPLOAD_DIR` ke root hasil restore. Jalankan typecheck dan migrasi hanya jika versi source membutuhkan migrasi sesudah backup; pastikan manifest dan database sumber tetap utuh.
5. Periksa halaman publik terbit dan unduh beberapa media. Bandingkan ukuran/hash file yang dikenal terhadap sumber backup tanpa menyalin nilainya ke laporan. Pastikan sesi admin lama tidak dibagikan sebagai bukti.
6. Setelah verifikasi berhasil, hentikan server scratch dan hapus database/root scratch saja. Untuk mengganti environment development, hentikan seluruh proses, ambil backup baru, pertahankan salinan lama, lalu tukar konfigurasi database dan root upload bersama-sama; restart aplikasi dan ulangi verifikasi.

## Bukti Wave 8

`bun run db:verify:restore` membuat database scratch serta root upload sintetis terpisah pada service PostgreSQL lokal. Skrip melakukan migrasi dari kosong, dump/restore database dan tar upload, memeriksa publikasi sintetis, SSR HTML, dan byte PNG persis sebelum dan sesudah restart dev server; lalu menghapus hanya artefak dengan UUID yang dibuat skrip. Tidak ada data database development atau credential dalam artefak repo.

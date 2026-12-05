# Backup dan restore portfolio lokal

Panduan ini untuk PostgreSQL Docker Compose lokal dan file upload di komputer yang sama. Ini bukan prosedur VPS/produksi. **Restore selalu masuk ke database dan folder scratch; jangan menimpa sumber sebagai langkah verifikasi.**

**Analogi:** database menyimpan katalog, upload menyimpan barang yang ditunjuk katalog. Padanan teknisnya: `media_assets` menyimpan metadata/path, sedangkan byte gambar/PDF berada di `UPLOAD_DIR_DEV`. Backup salah satunya saja tidak cukup untuk memulihkan media.

## Sebelum mulai

- Jalankan dari root repository dan pastikan Docker Compose PostgreSQL lokal berjalan.
- Command memakai shell Bash, GNU `realpath`, `tar`, dan `sha256sum`; tersedia pada Ubuntu lokal yang dipakai repo.
- `.env.local` harus berisi koneksi PostgreSQL development lokal; file ini rahasia, diabaikan Git, dan bermode `0600`. Jangan cetak atau menyalin isinya.
- Pastikan path `UPLOAD_ROOT` sama dengan `UPLOAD_DIR_DEV` yang benar-benar dipakai server. `.env.example` menggunakan `.tools/state/uploads/dev`.
- Pilih dua folder privat **di luar repository** dan sebaiknya pada disk terenkripsi: `BACKUP_PARENT` untuk arsip yang dipertahankan dan `SCRATCH_PARENT` untuk salinan sementara. Keduanya boleh dibuat bila belum ada; file dibuat dengan mode `0600` dan folder hasil dengan mode `0700`.
- Hentikan dev server, tes, dan upload lain selama membuat snapshot. Database dan upload harus berasal dari waktu yang berdekatan.
- Jangan jalankan `docker compose down -v`; opsi `-v` menghapus volume PostgreSQL.

## Buat backup dan uji restore di scratch

Ganti nilai `BACKUP_PARENT`, `SCRATCH_PARENT`, dan bila perlu `UPLOAD_ROOT` sebelum menjalankan. `BACKUP_DIR`, nama database scratch, serta upload root scratch dicetak **sebelum** operasi pertama yang dapat gagal. Arsip dan scratch disimpan pada path terpisah.

Jalankan block ini sebagai subshell: tanda kurung luar membuat `set -eu` hanya berlaku di proses anak, bukan shell terminal aktif. Jika perintah gagal, terminal pemanggil tetap terbuka dan trap mencoba membersihkan scratch.

```bash
(
  set -eu
  umask 077

  # Ganti dengan folder privat di luar repository.
  BACKUP_PARENT=/secure/backups/andri-cv
  SCRATCH_PARENT=/secure/scratch/andri-cv
  # Harus sama dengan UPLOAD_DIR_DEV pada konfigurasi lokal.
  UPLOAD_ROOT="$PWD/.tools/state/uploads/dev"

  RUN_ID="$(date -u +%Y%m%d%H%M%S)_$$"
  BACKUP_DIR="$BACKUP_PARENT/$RUN_ID"
  SCRATCH_DB="portfolio_restore_check_$RUN_ID"
  RESTORE_UPLOAD_ROOT="$SCRATCH_PARENT/portfolio_restore_upload_$RUN_ID"
  SCRATCH_DATABASE_CREATED=0
  SCRATCH_UPLOAD_CREATED=0

  cleanup() {
    exit_status=$?
    trap - EXIT
    cleanup_failed=0

    if [ "$SCRATCH_DATABASE_CREATED" -eq 1 ]; then
      if docker compose --env-file .env.local exec -T postgres sh -ceu \
        'dropdb --if-exists --username "$POSTGRES_USER" "$1"' sh "$SCRATCH_DB"; then
        printf 'Scratch database cleaned: %s\n' "$SCRATCH_DB"
      else
        cleanup_failed=1
        printf 'CLEANUP NEEDED — scratch database: %s\n' "$SCRATCH_DB" >&2
      fi
    fi

    if [ "$SCRATCH_UPLOAD_CREATED" -eq 1 ]; then
      if rm -rf -- "$RESTORE_UPLOAD_ROOT"; then
        printf 'Scratch upload root cleaned: %s\n' "$RESTORE_UPLOAD_ROOT"
      else
        cleanup_failed=1
        printf 'CLEANUP NEEDED — scratch upload root: %s\n' "$RESTORE_UPLOAD_ROOT" >&2
      fi
    fi

    if [ "$cleanup_failed" -eq 1 ] && [ "$exit_status" -eq 0 ]; then
      exit_status=1
    fi
    exit "$exit_status"
  }
  trap cleanup EXIT

  printf 'Backup archive (KEEP): %s\n' "$BACKUP_DIR"
  printf 'Scratch parent: %s\n' "$SCRATCH_PARENT"
  printf 'Scratch database: %s\n' "$SCRATCH_DB"
  printf 'Scratch upload root: %s\n' "$RESTORE_UPLOAD_ROOT"

  case "$BACKUP_PARENT" in
    /*) ;;
    *) printf 'Backup parent must be an absolute path.\n' >&2; exit 1 ;;
  esac
  case "$SCRATCH_PARENT" in
    /*) ;;
    *) printf 'Scratch parent must be an absolute path.\n' >&2; exit 1 ;;
  esac
  PROJECT_ROOT="$(pwd -P)"
  BACKUP_DIR_REAL="$(realpath -m "$BACKUP_DIR")"
  SCRATCH_UPLOAD_REAL="$(realpath -m "$RESTORE_UPLOAD_ROOT")"
  case "$BACKUP_DIR_REAL/" in
    "$PROJECT_ROOT/"*) printf 'Backup archive must be outside the repository.\n' >&2; exit 1 ;;
  esac
  case "$SCRATCH_UPLOAD_REAL/" in
    "$PROJECT_ROOT/"*) printf 'Scratch upload root must be outside the repository.\n' >&2; exit 1 ;;
  esac
  case "$SCRATCH_UPLOAD_REAL/" in
    "$BACKUP_DIR_REAL/"*) printf 'Scratch must be outside the backup archive directory.\n' >&2; exit 1 ;;
  esac
  case "$BACKUP_DIR_REAL/" in
    "$SCRATCH_UPLOAD_REAL/"*) printf 'Backup archive must be outside the scratch directory.\n' >&2; exit 1 ;;
  esac

  mkdir -p -m 700 "$BACKUP_PARENT" "$SCRATCH_PARENT"
  mkdir -m 700 "$BACKUP_DIR"
  mkdir -m 700 "$RESTORE_UPLOAD_ROOT"
  SCRATCH_UPLOAD_CREATED=1
  test -d "$UPLOAD_ROOT"

  # Dump memakai role/database dari environment container, bukan argumen password.
  docker compose --env-file .env.local exec -T postgres sh -ceu \
    'pg_dump --format=custom --no-owner --username "$POSTGRES_USER" --dbname "$POSTGRES_DB"' \
    > "$BACKUP_DIR/database.dump"
  tar --create --gzip --numeric-owner --acls --xattrs \
    --file="$BACKUP_DIR/uploads.tar.gz" --directory="$UPLOAD_ROOT" .
  chmod 600 "$BACKUP_DIR/database.dump" "$BACKUP_DIR/uploads.tar.gz"
  (cd "$BACKUP_DIR" && sha256sum database.dump uploads.tar.gz > checksums.txt)
  {
    printf 'git='; git rev-parse HEAD
    printf 'migration_journal_sha256='; sha256sum drizzle/meta/_journal.json | cut -d ' ' -f 1
    printf 'backup_utc='; date -u +%Y-%m-%dT%H:%M:%SZ
  } > "$BACKUP_DIR/manifest.txt"
  chmod 600 "$BACKUP_DIR/checksums.txt" "$BACKUP_DIR/manifest.txt"
  (cd "$BACKUP_DIR" && sha256sum -c checksums.txt)

  # Membuat target kosong dan langsung menandainya agar trap menghapusnya bila restore gagal.
  docker compose --env-file .env.local exec -T postgres sh -ceu \
    'createdb --username "$POSTGRES_USER" --owner="$POSTGRES_USER" "$1"' sh "$SCRATCH_DB"
  SCRATCH_DATABASE_CREATED=1
  docker compose --env-file .env.local exec -T postgres sh -ceu \
    'pg_restore --no-owner --exit-on-error --username "$POSTGRES_USER" --dbname "$1"' sh "$SCRATCH_DB" \
    < "$BACKUP_DIR/database.dump"
  tar --extract --gzip --no-same-owner --acls --xattrs \
    --file="$BACKUP_DIR/uploads.tar.gz" --directory="$RESTORE_UPLOAD_ROOT"

  # Bandingkan isi agregat; jangan mencetak data/credential portfolio.
  SOURCE_PROJECT_ROWS=$(docker compose --env-file .env.local exec -T postgres sh -ceu \
    'psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --tuples-only --no-align --command "SELECT count(*) FROM project_publications"')
  RESTORED_PROJECT_ROWS=$(docker compose --env-file .env.local exec -T postgres sh -ceu \
    'psql --username "$POSTGRES_USER" --dbname "$1" --tuples-only --no-align --command "SELECT count(*) FROM project_publications"' sh "$SCRATCH_DB")
  SOURCE_PROFILE_ROWS=$(docker compose --env-file .env.local exec -T postgres sh -ceu \
    'psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --tuples-only --no-align --command "SELECT count(*) FROM profile_publications"')
  RESTORED_PROFILE_ROWS=$(docker compose --env-file .env.local exec -T postgres sh -ceu \
    'psql --username "$POSTGRES_USER" --dbname "$1" --tuples-only --no-align --command "SELECT count(*) FROM profile_publications"' sh "$SCRATCH_DB")
  SOURCE_MEDIA_ROWS=$(docker compose --env-file .env.local exec -T postgres sh -ceu \
    'psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --tuples-only --no-align --command "SELECT count(*) FROM media_assets"')
  RESTORED_MEDIA_ROWS=$(docker compose --env-file .env.local exec -T postgres sh -ceu \
    'psql --username "$POSTGRES_USER" --dbname "$1" --tuples-only --no-align --command "SELECT count(*) FROM media_assets"' sh "$SCRATCH_DB")
  SOURCE_FILES=$(find "$UPLOAD_ROOT" -type f | wc -l | tr -d ' ')
  RESTORED_FILES=$(find "$RESTORE_UPLOAD_ROOT" -type f | wc -l | tr -d ' ')
  test "$SOURCE_PROJECT_ROWS" = "$RESTORED_PROJECT_ROWS"
  test "$SOURCE_PROFILE_ROWS" = "$RESTORED_PROFILE_ROWS"
  test "$SOURCE_MEDIA_ROWS" = "$RESTORED_MEDIA_ROWS"
  test "$SOURCE_FILES" = "$RESTORED_FILES"
  printf 'Scratch restore matched: project=%s, profile=%s, media rows=%s, upload files=%s\n' \
    "$RESTORED_PROJECT_ROWS" "$RESTORED_PROFILE_ROWS" "$RESTORED_MEDIA_ROWS" "$RESTORED_FILES"
  printf 'Backup archives retained at: %s\n' "$BACKUP_DIR"
)
```

Jika selesai normal, trap menghapus database/root scratch dan menyisakan arsip di `BACKUP_DIR`. Jika operasi gagal, trap tetap mencoba menghapus **hanya** scratch yang berhasil dibuat; arsip tidak pernah dihapus otomatis. Folder arsip dapat berisi file parsial jika `pg_dump`, `tar`, checksum, atau pemeriksaan lain gagal; jangan anggap arsip itu valid sebelum checksum dan verifikasi restore lulus, dan jangan menimpa foldernya pada percobaan berikutnya. Bila cleanup scratch juga gagal, output menyebut nama database/path secara tepat.

## Jika shell atau mesin berhenti sebelum trap selesai

Jangan menebak nama dan jangan menghapus folder backup. Salin nilai **Scratch parent**, **Scratch database**, dan **Scratch upload root** dari output preflight. Setelah memastikan nama database diawali `portfolio_restore_check_` dan folder upload adalah anak langsung `SCRATCH_PARENT` dengan awalan `portfolio_restore_upload_`, jalankan cleanup berikut. Ganti semua nilai contoh dengan teks yang tercetak untuk run yang gagal; cleanup hanya menjalankan `dropdb` pada satu nama scratch tersebut dan `rm` pada satu folder scratch tersebut.

```bash
(
  set -eu
  RECOVERY_DB='SALIN_NAMA_SCRATCH_DATABASE_DARI_OUTPUT'
  SCRATCH_PARENT='SALIN_SCRATCH_PARENT_DARI_OUTPUT'
  RECOVERY_UPLOAD_ROOT='SALIN_SCRATCH_UPLOAD_ROOT_DARI_OUTPUT'

  case "$RECOVERY_DB" in
    portfolio_restore_check_*) ;;
    *) printf 'Refusing non-scratch database name.\n' >&2; exit 1 ;;
  esac
  case "$RECOVERY_UPLOAD_ROOT" in
    "$SCRATCH_PARENT"/portfolio_restore_upload_*) ;;
    *) printf 'Refusing path outside the recorded scratch parent.\n' >&2; exit 1 ;;
  esac
  test "$RECOVERY_UPLOAD_ROOT" != "$SCRATCH_PARENT"

  docker compose --env-file .env.local exec -T postgres sh -ceu \
    'dropdb --if-exists --username "$POSTGRES_USER" "$1"' sh "$RECOVERY_DB"
  if [ -d "$RECOVERY_UPLOAD_ROOT" ]; then
    rm -rf -- "$RECOVERY_UPLOAD_ROOT"
  fi
)
```

Jika nama/path tidak tercetak atau tidak cocok dengan guard, **berhenti dan jangan gunakan wildcard cleanup**. Periksa folder scratch secara manual atau minta audit; jangan menghapus `BACKUP_DIR`, `andri_dev`, volume PostgreSQL, atau `UPLOAD_DIR_DEV`. Jika `dropdb` mengatakan database masih dipakai, identifikasi hanya koneksi ke nama scratch yang tercetak; jangan pakai opsi force.

## Verifikasi aplikasi dengan data sintetis

`bun run db:verify:restore` menguji aplikasi dengan fixture sintetis, bukan membaca backup pribadi. Prasyarat: `DATABASE_URL_TEST` menunjuk PostgreSQL loopback port 5432/database `andri_test`, Docker service hidup, dependency terpasang, dan port lokal dinamis tersedia. Skrip menolak target non-test/remote, membuat database/upload scratch sintetis, menjalankan dump/restore, lalu memeriksa HTML publik dan byte gambar sebelum/sesudah restart. Ia membersihkan artefak UUID yang dibuatnya.

```bash
bun run db:verify:restore
```

Hasil sukses berakhir dengan teks sejenis:

```text
Synthetic project + media backup restored into an isolated scratch database/upload root. Published HTML and exact image bytes passed before and after application restart.
```

Jika `DATABASE_URL_TEST is required`, lengkapi konfigurasi lokal tanpa mengarahkan verifier ke dev. Jika target ditolak, periksa bahwa URL berakhir `/andri_test` dan host loopback. Jika Docker mati, jalankan `bun run db:up`, lalu ulangi verifier. Bukti verifier ini sintetis dan tidak membuktikan arsip pribadi tertentu dapat dipulihkan.

## Menyimpan dan memulihkan arsip

- Simpan `database.dump`, `uploads.tar.gz`, `checksums.txt`, dan `manifest.txt` bersama sebagai satu set privat; buat salinan kedua pada media terenkripsi terpisah.
- Untuk mengecek arsip yang disimpan, jalankan `sha256sum -c checksums.txt` dari folder yang memuat file-file itu. Setiap baris harus berakhir `OK`.
- Jangan membuang arsip setelah satu pemeriksaan. Uji pemulihan ke scratch secara berkala.
- Mengganti development dengan hasil restore adalah operasi terpisah yang dapat menimpa data; prosedur ini tidak menukar URL atau menimpa `andri_dev`.

Database dan file runtime harus diperlakukan sebagai pasangan. Database test hanya untuk fixture/test; backup pribadi tidak disalin ke `andri_test`. Laporan cukup menyebut hasil, jumlah agregat, dan command—jangan sertakan credential, isi portfolio, cookie, atau nama file sensitif.

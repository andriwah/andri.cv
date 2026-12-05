# Portfolio Andri Wahyudi

Ini adalah situs portfolio pribadi berbasis TanStack Start, React, TypeScript, dan Bun. Ada dua pengalaman:

- **Pengunjung** membaca profil dan proyek yang sudah diterbitkan dalam Bahasa Indonesia atau English.
- **Andri sebagai pemilik** masuk ke admin untuk mengedit profil/proyek, melihat preview privat, lalu menerbitkannya.

Bayangkan situs seperti kantor kecil: halaman publik adalah ruang tunggu, admin adalah ruang kerja terkunci, PostgreSQL adalah buku catatan, dan folder upload menyimpan berkas. Pengunjung hanya melihat salinan konten yang sudah diterbitkan.

## Mulai membaca

Jika ini pertama kali Anda membuka proyek, baca berurutan:

1. [Glosarium istilah](docs/guides/glossary.md) — browser, server, API, database, draft, dan istilah lain dengan contoh proyek ini.
2. [Peta kode](CONTEXT-MAP.md) — ikuti satu permintaan pengunjung dan satu penyimpanan draft sampai ke file nyata.
3. [Setup lokal dari nol](docs/guides/local-a-to-z.md) — siapkan `.env.local`, PostgreSQL, akun pemilik, lalu jalankan situs.
4. [Cara kerja harian](docs/guides/workflow.md) — pilih file yang tepat untuk perubahan yang ingin dibuat.
5. [Development FE–BE](docs/guides/development.md) — pelajari bagaimana browser, route, validasi, server, dan database bekerja bersama.
6. [Testing](docs/guides/testing.md) dan [Bruno](docs/guides/bruno-local.md) — bedakan tes otomatis dengan permintaan HTTP manual.

## Jika ingin melakukan sesuatu

| Tujuan Anda                                          | Baca ini                                                                          |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| Menjalankan aplikasi pada checkout baru              | [Setup lokal](docs/guides/local-a-to-z.md)                                        |
| Memahami draft, preview, publish ID/EN               | [Alur kerja](docs/guides/workflow.md#jejak-proyek-dari-draft-ke-halaman-publik)   |
| Mengubah tampilan atau menambah route                | [Development](docs/guides/development.md) dan [peta kode](CONTEXT-MAP.md)         |
| Mengubah data/database                               | [Development](docs/guides/development.md#backend-dan-database)                    |
| Menambah tes atau memeriksa perubahan                | [Testing](docs/guides/testing.md)                                                 |
| Mengirim GET API manual                              | [Bruno lokal](docs/guides/bruno-local.md)                                         |
| Memilih library untuk fitur                          | [Library dan tool](docs/guides/libraries.md)                                      |
| Menemukan folder/config atau tahu apa yang generated | [Folder dan konfigurasi](docs/guides/folders-and-config.md)                       |
| Membuat dan menguji backup/restore                   | [Runbook backup/restore scratch](docs/runbooks/local-portfolio-backup-restore.md) |
| Menemukan brief, keputusan, audit, atau sejarah      | [Indeks dokumen agen](docs/agents/README.md)                                      |

## Quick start lokal

Perlu Bun 1.4.4 pada checkout ini, Node.js 22 atau lebih baru, dan Docker Compose. Semua langkah rinci, hasil yang diharapkan, serta perbaikan umum ada di [setup lokal A–Z](docs/guides/local-a-to-z.md).

Jalankan dari root repository:

```bash
if [ -e .env.local ]; then
  echo '.env.local sudah ada; dilewati agar tidak tertimpa.'
else
  (umask 077; cp --no-clobber .env.example .env.local)
fi
chmod 600 .env.local
```

Jika `.env.local` sudah ada, jangan menimpanya. Buka file itu dengan editor lokal dan ganti placeholder bila perlu sebelum menjalankan perintah berikut. Jangan cetak atau kirim isinya. File ini diabaikan Git.

```bash
bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun run db:migrate:test
```

Untuk masuk ke admin lokal, provision akun pemilik satu kali, masukkan ID pemilik yang dicetak ke `OWNER_USER_ID` di `.env.local`, lalu mulai server:

```bash
bun run auth:provision-owner
bun run dev --host 127.0.0.1
```

Buka `http://127.0.0.1:3000`. Pemeriksaan database yang sehat adalah GET `/api/health` dengan respons `{"status":"ok","database":"connected"}`. Login/admin memerlukan pemilik yang sudah dikonfigurasi. Database baru tidak memuat konten pribadi atau proyek contoh.

## Cara kerja konten

Teks tombol dan pesan UI diterjemahkan lewat `messages/id.json` dan `messages/en.json`. Isi profil dan proyek disimpan di PostgreSQL. Menekan **Save draft** menyimpan naskah privat; **Preview** menampilkan naskah itu kepada pemilik; **Publish** menyalin isinya ke snapshot yang dibaca pengunjung. Proyek harus memiliki terjemahan ID dan EN sebelum publish.

Gunakan hanya fakta, proyek, aset, dan tautan yang sudah diverifikasi serta boleh dipublikasikan. Status fakta/konten terbaru dicatat dalam [kesiapan konten](docs/agents/portfolio-content-readiness.md). Lihat [rencana induk](docs/agents/portfolio-master-plan.md) untuk status proyek dan [indeks dokumen agen](docs/agents/README.md) untuk arsip wave.

## Perintah pemeriksaan

```bash
bun run check
bun run typecheck
bun run lint
bun run build
bun run test:api
```

Playwright menggunakan `andri_test` dan direktori upload test yang terpisah. Jangan menjalankan contoh mutasi Bruno di database development sebagai smoke. Hentikan server dev sebelum `bun run test:api`, sebab runner memulai servernya sendiri.

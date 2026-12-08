# Cara kerja di proyek ini

Panduan ini menunjukkan urutan yang dipakai saat mengedit portfolio. Jika istilah seperti route atau draft masih baru, buka [glosarium](glossary.md). Semua command dijalankan dari root repo; setup pertama ada di [panduan lokal](local-a-to-z.md).

## Pilih perubahan berdasarkan tujuan

| Yang ingin dilakukan                          | Tempat utama                                                                       | Bagaimana memeriksa                                                            |
| --------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Mengubah profil/tech stack/experience/contact | CMS `/admin/profile`                                                               | Save → preview ID/EN → publish → baca halaman ID/EN.                           |
| Mengubah artikel proyek                       | CMS `/admin/projects`                                                              | Save draft → preview ID/EN → publish → cek detail publik.                      |
| Mengubah label tombol atau pesan error        | `messages/id.json` dan `messages/en.json`                                          | `bun run typecheck`, lalu periksa kedua bahasa.                                |
| Mengubah layout atau interaksi                | `src/routes/`, `src/modules/*/components/`, `src/components/ui/`, `src/styles.css` | Periksa browser, keyboard, tes terkait, dan ukuran layar yang terdampak.       |
| Mengubah endpoint atau validasi               | `src/routes/api/` dan modul `src/modules/<fitur>/`                                 | Tes API untuk sukses, input tidak valid, akses privat, dan error yang relevan. |
| Mengubah tabel database                       | `src/database/schema.ts` dan `drizzle/`                                            | Generate/review migrasi; terapkan ke DB development dan test.                  |
| Mengubah media upload                         | `src/modules/media/` dan `src/integrations/filesystem/`                            | Tes upload, baca, akses draft/publik, dan cleanup pada upload test.            |

**Konten berbeda dari UI copy.** Kata “Simpan” di tombol berasal dari Paraglide. Judul dan isi sebuah proyek berasal dari database. Mengubah pesan tombol tidak mengubah artikel; menyimpan artikel sebagai draft tidak mengubah snapshot publik.

## Jejak proyek dari draft ke halaman publik

Contoh tes menggunakan teks sintetis: `Contoh proyek sintetis` untuk ID dan `Synthetic example project` untuk EN. Slug di tes dibuat unik agar tidak bentrok. Contoh ini menerangkan perilaku; jangan mengirim body sintetis ke database development.

| Tahap              | Yang terlihat                                                                               | Yang terjadi di kode/data                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sebelum Save       | Editor menampilkan judul ID dan EN; halaman publik tidak menampilkan proyek baru.           | Form berada di `project-admin-editor.tsx`. Nilai belum dikirim.                                                                                                           |
| Sesudah Save draft | Preview privat menampilkan teks dua bahasa dan link/toggle draft; daftar publik tetap sama. | `project-admin-requests.ts` mengirim PUT. `src/routes/api/admin/projects/$projectId.ts` memeriksa owner dan memanggil `saveProjectDraft`; data masuk ke `project_drafts`. |
| Sesudah Publish    | Pengunjung dapat membaca `/id/projects/<slug-id>` dan `/en/projects/<slug-en>`.             | Route publish memanggil `publishProject`, yang memvalidasi dua locale lalu menyalin nilai ke `project_publications` dalam transaksi.                                      |

**Analogi:** naskah editor boleh berubah kapan saja; edisi yang sudah dibagikan tetap sama sampai diganti dengan publish baru. Padanan teknisnya adalah dua tabel draft/publikasi terpisah. `tests/api/projects.spec.ts` memeriksa bahwa publik tidak melihat marker sintetis sebelum publish lalu melihat kedua locale sesudahnya.

Halaman yang membaca data:

- Route HTML daftar: `src/routes/projects.index.tsx`.
- Route HTML detail: `src/routes/projects.$slug.tsx`.
- Route JSON daftar: `src/routes/api/projects/$locale.ts`.
- Route JSON detail: `src/routes/api/projects/$locale/$slug.ts`.
- Aturan simpan/publish: `src/modules/projects/server/projects.server.ts`.
- Bentuk tabel: `src/database/schema.ts`.

Proyek harus memiliki terjemahan ID dan EN untuk publish. Jika data hanya tersimpan sebagai draft, pengunjung tidak dapat membaca draft lewat API publik. Pada database baru tidak ada proyek contoh yang otomatis ditambahkan.

## Alur profil

Profil mengikuti pola yang sama:

1. Edit dua bahasa dalam `/admin/profile`.
2. Save draft ke `PUT /api/admin/profile`; data berada pada `profile_drafts`.
3. Preview privat menggunakan `GET /api/admin/profile/preview`.
4. Publish melalui `POST /api/admin/profile/publish`; snapshot publik tersimpan pada `profile_publications`.
5. Halaman publik membaca snapshot, bukan isi form yang belum diterbitkan.

Contoh server ada di `src/routes/api/admin/profile.ts`, `src/routes/api/admin/profile/publish.ts`, dan `src/modules/profile/server/profile.server.ts`. Tes perilaku ada di `tests/api/profile.spec.ts`.

## Siklus perubahan kode

1. Tulis hasil yang diharapkan, termasuk siapa yang boleh mengakses, apa yang terjadi jika data kosong, dan bagaimana ID/EN berbeda.
2. Temukan route dan modul dari [peta kode](../../CONTEXT-MAP.md). Jangan mulai dengan membuat folder baru jika pemilik fitur sudah ada.
3. Jika perubahan hanya teks UI, edit kedua file `messages/`. Jika data CMS berubah, periksa apakah draft dan publikasi perlu sama-sama diperbarui.
4. Untuk perubahan data, validasi input dengan Zod di client demi umpan balik dan di server demi keamanan. Jika tabel berubah, edit schema Drizzle dan buat migrasi.
5. Tambahkan atau sesuaikan tes di `tests/api/`. Gunakan data sintetis yang bisa dibersihkan.
6. Jalankan pemeriksaan sesuai risiko. Untuk perubahan aplikasi, biasanya `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, dan tes Playwright terkait.
7. Baca diff, termasuk file baru dan status Git. Pastikan `.env.local`, upload, output tes, dan generated file yang tidak dimaksudkan tidak ikut.

**Analogi perubahan FE–BE:** menambah field form seperti menambah kolom pada formulir dan jalur pengarsipan. Field perlu tampil (FE), diterima dan diperiksa (Zod/server), disimpan dengan bentuk yang tepat (Drizzle/database), lalu punya assertion tes. Mengubah hanya komponen form belum menyelesaikan alur.

## Pemisahan aman dev dan test

`andri_dev` adalah database kerja lokal yang mungkin berisi data yang ingin dipertahankan. `andri_test` untuk akun dan konten sintetis Playwright. `bun run test:api` memaksa server tes ke `DATABASE_URL_TEST` dan memakai `UPLOAD_DIR_TEST` yang berbeda.

GET health/public bisa dipakai untuk smoke baca. Jangan menjalankan create/save/publish/delete/upload contoh sebagai smoke pada dev; perubahan konten berulang dibuktikan dengan `bun run test:api`. Bruno adalah klien HTTP manual, bukan mekanisme isolasi otomatis. Detail alurnya di [panduan Bruno](bruno-local.md).

## Saat ada masalah

- App tidak start: ikuti [tabel bantuan setup](local-a-to-z.md#10-jika-gagal).
- GET health membalas `503`: periksa service/migrasi DB; jangan menafsirkan sebagai data kosong.
- Proyek baru tidak terlihat publik: periksa apakah draft sudah dipublish dan kedua locale valid.
- Tes mengganggu port: hentikan server pribadi pada 3000–3003 sebelum runner.
- Perlu membuktikan backup: jalankan runbook di [scratch](../runbooks/local-portfolio-backup-restore.md), bukan menimpa DB sumber.

## Baca berikutnya

[Peta kode](../../CONTEXT-MAP.md) · [Development FE–BE](development.md) · [Testing](testing.md) · [Library](libraries.md) · [Folder/config](folders-and-config.md)

# Audit Wave 23 — Projects Home dari CMS

Tanggal: 8 Desember 2026. Baseline `fe7178b`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti

- **Deskripsi section** berasal dari `profile.projectsDescription[locale]`; kosong memakai paragraf Lorem. Admin menampilkan input ID/EN dengan placeholder Lorem.
- **Maksimal 4 kartu** mengikuti urutan CMS `publishedSortOrder`; `featured` tidak lagi memengaruhi pemilihan/urutan Home. Unit test `selectHomeProjects` dan tes integrasi 5 proyek membuktikan urutan serta batas 4; halaman `/projects` tetap menampilkan seluruh proyek terbit.
- **Placeholder kosong** berjumlah 4 kartu wireframe `No image`, tanpa `<img>`, tautan, tombol, atau baris aksi. Dummy `home-project-01..04.webp` dihapus dan tidak ada referensi tersisa.
- **Website/GitHub** disimpan per proyek (draft/published), dengan URL dan toggle tampil. Kartu hanya merender tautan jika URL ada dan toggle aktif; `target="_blank"`/`rel="noreferrer"` diuji. Kombinasi Website+GitHub, Website saja, GitHub toggle off, dan keduanya off tercakup.
- **Validasi dan isolasi:** URL website harus https, GitHub harus `https://github.com/...`; URL invalid menghasilkan 400 dengan field error. Publish menyalin nilai draft; perubahan draft setelah publish tidak mengubah publikasi.
- **Admin:** grup Tautan berisi Website URL, GitHub URL, dan checkbox tampil; field dapat diakses dan dimuat dari draft.
- **Migrasi** `0014_handy_grandmaster.sql` menambah delapan kolom (show default `true`) dan snapshot/journal; diterapkan pada `andri_test` dan `andri_dev`; `db:generate` melaporkan tidak ada schema drift.
- Screenshot 32 file `projects-{empty,published}` di `.tools/state/wave-23/`; empty 1440 ID light, published 1440 ID light, dan published 390 EN dark diperiksa langsung.

## Standards dan gate

- Named arrow function, tipe konkret, tanpa `any` manual. Schema form/update, server save/publish/list, request parser, dan admin editor membawa field link/toggle secara konsisten.
- Tes Home/Projects/migrasi diperbarui; `project-order-delete` menguji urutan CMS, batas 4, placeholder, dan varian link. Seluruh tes auth/SEO/media/Wave 10–22 tetap lulus.
- Gate aktual mandor:

| Perintah                               | Hasil aktual                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                         | Lulus, exit 0                                                                   |
| `bun run typecheck`                    | Lulus, exit 0                                                                   |
| `bun run build`                        | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)       | **Lulus 38/38**, exit 0 (2,4 menit)                                             |
| `bun run db:migrate:test`              | Lulus, exit 0                                                                   |
| `bun run db:migrate` (dev)             | Lulus, exit 0; delapan kolom `projects` ada                                     |
| `bun run db:generate`                  | Lulus · no schema changes                                                       |
| `bunx prettier --check` file perubahan | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`       | Lulus, exit 0                                                                   |
| `bun run check`                        | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 23 lulus. |

`bun run check` tidak mencerminkan masalah wave: `.claude/settings.local.json` adalah tooling lokal yang untracked dan diabaikan Git global.

## Saran non-blocking

- Kolom/toggle `featured` masih ada di admin dan database, tetapi tidak lagi memengaruhi Home. Hapus atau jelaskan perannya pada Wave 26 cleanup.
- Pesan validasi URL di schema proyek masih berbahasa Indonesia saja; audit copy Wave 26 dapat membuatnya mengikuti locale admin.

## Keputusan

Wave 23 **LULUS.** Mandor dapat men-stage source, messages, migrasi + snapshot/journal, penghapusan empat dummy WebP, tes, handoff, dan audit lalu membuat commit lokal. Enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

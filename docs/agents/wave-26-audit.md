# Audit Wave 26 — Projects, Jurnal, 404, copy audit, cleanup

Tanggal: 8 Desember 2026. Baseline `7f5e316`, branch `codex/portfolio-rewrite`. **Status awal: LULUS** — dikoreksi menjadi **BELUM LULUS** setelah re-audit menemukan halaman Jurnal belum konsisten dengan sistem desain Projects/Home. Revisi Jurnal/404 kemudian **LULUS**; lihat [wave-26-reaudit.md](./wave-26-reaudit.md) dan [wave-26-reaudit-2.md](./wave-26-reaudit-2.md).

## Spec dan bukti

- **Projects index** memakai sistem Home: skip link, navigation, `PublicFooter`, kicker “Arsip proyek” + count, h1 display, deskripsi CMS/fallback, grid semua proyek memakai kartu Home (tanpa batas 4), nomor kartu, cover/NoImage, link Website/GitHub CMS, empty state dengan heading/deskripsi/links, unavailable alert.
- **Project detail** memakai header artikel, cover/NoImage, ringkasan, link Website/GitHub CMS, body, tautan semua proyek, footer situs; not-found/unavailable memakai state editorial.
- **Jurnal** memakai kicker “Catatan”, h1 display, empty state baru, links, `PublicFooter`, noindex tetap.
- **404 generik** full-screen terpusat: angka 404 besar, heading/deskripsi baru, links Home/Projects ber-locale, noindex; project not-found konsisten di dalam shell.
- **Copy** hanya tabel “Diterapkan di Wave 26” yang berubah; CMS/personal/placeholder Lorem/admin tidak diubah. Key yatim (`selected_work`, `projects_empty`, `software_engineer`, `profile_location`, `all_projects`, `project_not_found`) dihapus; token `--spacing-editorial-education-gap` dihapus.
- 40 screenshot di `.tools/state/wave-26/`: projects index empty/published, project detail, journal empty, 404 (1440/390 × ID/EN × light/dark); 320 px tanpa overflow.
- Tidak ada migrasi DB; `db:generate` no changes; `featured` tidak diubah.

## Gate aktual

| Perintah                               | Hasil aktual                                                   |
| -------------------------------------- | -------------------------------------------------------------- |
| `bun run lint`                         | Lulus, exit 0                                                  |
| `bun run typecheck`                    | Lulus, exit 0                                                  |
| `bun run build`                        | Lulus, exit 0                                                  |
| `bun run test:api` penuh — run 1       | **Lulus 42/42**, exit 0 (3,0 menit)                            |
| `bun run test:api` penuh — run 2       | **Lulus 42/42**, exit 0 (3,0 menit)                            |
| `bun run test:api` penuh — run 3       | **Lulus 42/42**, exit 0 (3,0 menit)                            |
| Tes Home isolated — run 1/2/3          | Lulus 1/1 ×3 (21,5 / 20,7 / 20,9 detik)                        |
| `bunx prettier --check` file perubahan | Lulus, exit 0                                                  |
| `./scripts/rtk git diff --check`       | Lulus, exit 0                                                  |
| `bun run db:generate`                  | No schema changes                                              |
| `bun run check`                        | Gagal hanya karena `.claude/settings.local.json` tooling lokal |

## Catatan non-blocking

- **404 root** memakai `PublicMessageState` full-screen yang membungkus konten dalam `<div>`, bukan `<main>`; project not-found/unavailable sudah berada di dalam `<main>` route. Untuk landmark a11y yang konsisten, bungkus full-screen dengan `<main>` pada cleanup mikro berikutnya.
- **Project unavailable** memakai `project_server_error` sebagai judul dan `projects_unavailable` sebagai deskripsi; keduanya pesan error sehingga terasa berulang. Copy dapat dirapikan pada follow-up.
- **Projects index empty** masih menampilkan deskripsi section CMS/fallback di atas panel empty; jika deskripsi masih Lorem, ada dua blok penjelasan. Tidak mengganggu fungsi; bisa dirapikan bersamaan cleanup copy.
- Enam SVG sumber yang sebelumnya untracked sudah tidak ada; konsisten dengan instruksi “hapus image dummy”. `indonesia-map.svg`, favicon, dan fonts tetap.
- Test CTA Home melebarkan batas lebar assertion dari 50% ke 75% karena copy “Lihat semua proyek/View all projects” lebih panjang; perilaku layout tidak berubah dan suite stabil 3/3.

## Keputusan

Wave 26 **LULUS.** Mandor dapat men-stage messages, halaman Projects/Jurnal/404, komponen state, styles, tes, handoff, dan audit lalu membuat commit lokal. Tidak ada push atau deployment.

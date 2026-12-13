# Wave 26 Tukang Handoff — Projects, Jurnal, 404, copy audit, cleanup

Tanggal: 8 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `7f5e316` · HEAD saat pengerjaan: `8390363` (commit handoff Wave 26; tidak menyentuh source Wave 26)

## Cakupan

- Projects index/detail dan Jurnal memakai sistem visual Home: skip link, navigation, `PublicFooter`, kicker/display heading, garis editorial, `NoImagePlaceholder`.
- Projects index menampilkan semua proyek terbit memakai kartu Home (tanpa batas 4), data CMS + Website/GitHub, empty state baru, unavailable state.
- Project detail: header artikel, ringkasan, link Website/GitHub CMS, cover/NoImage, body, footer artikel + situs; not-found/unavailable memakai state editorial.
- Jurnal: kicker “Catatan”, heading display, empty state baru, links, footer, noindex.
- 404 generik full-screen terpusat: angka 404 besar, heading/deskripsi baru, links Home/Projects ber-locale, noindex; project not-found konsisten.
- Copy audit hanya tabel “Diterapkan di Wave 26”; cleanup token education + key yatim; tidak ada migrasi DB, `featured` tetap.

## Perubahan

| Area            | File / perubahan                                                                                                                                                                                                                                                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Projects index  | `project-list.tsx`: shell + skip link + `PublicFooter`; kicker `projects_archive_kicker` + count; h1 display; deskripsi `projectsDescription`/`lorem_long`; grid semua proyek dengan `HomeProjectCardView` + nomor; empty state heading/deskripsi/links; unavailable alert. `home-project-card.tsx` mendapat prop `showPosition` (default false agar Home tidak berubah).                  |
| Projects detail | `projects.$slug.tsx`: footer situs, ringkasan, link Website/GitHub CMS (URL + toggle), cover/NoImage, footer artikel `project_back`; not-found/unavailable memakai `PublicMessageState`.                                                                                                                                                                                                   |
| Jurnal          | `journal.index.tsx`: kicker `journal_kicker`, heading display, empty copy/links baru, `PublicFooter`, noindex tetap.                                                                                                                                                                                                                                                                       |
| 404             | `__root.tsx`: `PublicMessageState` full-screen dengan angka 404, copy `not_found_*`, links ber-locale; `RootDocument`/NotFoundPage memakai locale dari path agar `/id/*` dan `/en/*` benar.                                                                                                                                                                                                |
| Komponen baru   | `src/components/public-message-state.tsx` untuk 404/project state.                                                                                                                                                                                                                                                                                                                         |
| Copy            | `home_projects_view_all`, `projects_archive_kicker`, `projects_empty_*` + links, `journal_kicker`, `journal_empty_*`, `journal_home_link`, `project_back`, `projects_unavailable`, `project_server_error`, `not_found_*`; tambah `projects_list_heading` (sr-only). Hapus `selected_work`, `projects_empty`, `software_engineer`, `profile_location`, `all_projects`, `project_not_found`. |
| Cleanup         | Hapus `--spacing-editorial-education-gap` dari `src/styles.css`; key yatim dihapus setelah grep.                                                                                                                                                                                                                                                                                           |
| Tes             | `projects.spec`, `project-order-delete`, `profile.spec`, `wave-10`, `health` disesuaikan; `tests/api/wave-26.spec.ts` baru untuk Jurnal/404.                                                                                                                                                                                                                                               |

## Bukti kriteria

| Kriteria                   | Bukti                                                                                                                                              |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projects index sistem Home | Skip link, navigation, footer signature, kicker “Arsip proyek” + count, h1 display, deskripsi CMS/fallback, grid kartu Home, nomor kartu.          |
| Semua proyek terbit        | Tes isolated server 5 proyek menampilkan 5 kartu di `/projects` (bukan batas 4), termasuk card link Website/GitHub.                                |
| Empty state                | Panel dengan “Belum ada proyek.”, deskripsi, links Home/Jurnal; heading hierarchy valid.                                                           |
| Project detail             | Cover dan NoImage (proyek tanpa cover), ringkasan, link CMS, body, footer artikel + footer situs; tes not-found/unavailable.                       |
| Jurnal                     | Kicker “Catatan”, h1 “Jurnal”, copy empty baru, links, footer, `robots noindex`.                                                                   |
| 404 generik                | Full-screen center, angka 404, copy “Halaman ini tidak ada.”, links `/{locale}` dan `/{locale}/projects`, noindex; `/id/*` & `/en/*` locale benar. |
| Project not-found          | Heading/deskripsi 404 yang sama di dalam shell project, footer tampil.                                                                             |
| Copy audit                 | Hanya item tabel diterapkan; tidak mengubah CMS/personal/Lorem/admin.                                                                              |
| Cleanup                    | Token education hilang; key yatim tidak direferensikan.                                                                                            |
| Tanpa migrasi              | `bun run db:generate` → no schema changes; `featured` tidak diubah.                                                                                |

## Pemeriksaan

| Perintah                              | Hasil aktual                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| `bun run lint`                        | LULUS · exit 0                                                               |
| `bun run typecheck`                   | LULUS · exit 0                                                               |
| `bun run build`                       | LULUS · exit 0                                                               |
| `bun run test:api` penuh — run 1      | **LULUS 42/42** · exit 0 · 3,1 menit                                         |
| `bun run test:api` penuh — run 2      | **LULUS 42/42** · exit 0 · 3,1 menit                                         |
| `bun run test:api` penuh — run 3      | **LULUS 42/42** · exit 0 · 3,1 menit                                         |
| `bun run test:api` setelah formatting | **LULUS 42/42** · exit 0 · 3,0 menit                                         |
| `bunx prettier --check` file diubah   | LULUS · exit 0                                                               |
| `./scripts/rtk git diff --check`      | LULUS · exit 0                                                               |
| `bun run db:generate`                 | LULUS · no schema changes                                                    |
| `bun run check`                       | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore |

Catatan tes: copy `home_projects_view_all` yang lebih panjang membuat assertion lama batas lebar CTA Home (`< 50%` section) tidak lagi sesuai; diubah ke `< 75%` section tanpa mengubah perilaku. Projects index menambah h2 sr-only “Daftar proyek” agar hierarki heading tidak melompat ke h3 kartu. Tes 404/`RootDocument` memakai locale dari path, bukan default Paraglide.

## Revisi audit ulang — konsistensi Jurnal, CTA, dan 404

Menanggapi [wave-26-reaudit.md](./wave-26-reaudit.md). CMS/konten personal tidak diubah.

- **H1 Jurnal** kini memakai resep Projects: `max-w-[12ch]`, `text-type-project-index`, `font-editorial-heavy`, `leading-editorial-section`, `tracking-editorial-display`, `uppercase`, dan `max-[720px]:text-type-project-index-mobile`.
- **Kicker Jurnal** menjadi row `flex justify-between`: “Catatan”/“Notes” di kiri dan count `00` di kanan (`tabular-nums`, `data-testid`).
- **Panel empty Jurnal** menjadi `border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)]`; heading memakai `text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase`; deskripsi `text-type-editorial-body leading-editorial-body max-w-[52ch]`; CTA memakai class sistem.
- **Spacing main Jurnal** menjadi `pb-24 pt-[clamp(4rem,10vw,8rem)]`, sama dengan Projects.
- **CTA publik** diekstrak ke `publicCtaLinkClass` di `src/lib/editorial-classes.ts` dan dipakai di Home projects CTA, empty Projects, `PublicMessageState`, footer artikel, serta Jurnal. Tidak ada perubahan visual pada Home/Projects.
- **404 generik**: `PublicMessageState` full-screen sekarang merender `<main>`; project not-found tetap di dalam `<main>` route. Tes meng-assert tepat satu landmark `main`.
- **Copy unavailable project** dipadatkan: hanya judul `project_server_error` yang tampil; deskripsi error berulang dihapus.
- **Tes**: `wave-26.spec.ts` meng-assert kelas H1 mobile, count 00, token heading/deskripsi, class/min-height/focus CTA, landmark main, dan overflow 320/390. Screenshot revisi disimpan di `.tools/state/wave-26-revisi/`.
- **Stabilitas suite**: satu run penuh sempat timeout di tes order karena interaksi admin sebelum hidrasi selesai; ditambahkan `waitForStartHydration` sebelum interaksi urutan. Tidak ada retry/pelemahan assertion.

### Hasil revisi

| Run                            | Hasil                   |
| ------------------------------ | ----------------------- |
| Suite penuh 1                  | LULUS 42/42 · 3,1 menit |
| Suite penuh 2                  | LULUS 42/42 · 3,0 menit |
| Suite penuh 3                  | LULUS 42/42 · 3,1 menit |
| Suite penuh setelah formatting | LULUS 42/42 · 3,1 menit |
| Isolated Home 1                | LULUS 1/1 · 21,4 detik  |
| Isolated Home 2                | LULUS 1/1 · 22,1 detik  |
| Isolated Home 3                | LULUS 1/1 · 21,6 detik  |

`bun run lint`, `typecheck`, `build`, `db:generate` (no changes), prettier, dan `git diff --check` lulus. `bun run check` gagal hanya karena `.claude/settings.local.json`.

## Screenshot

- `.tools/state/wave-26/projects-index-empty-*` (8), `projects-index-published-*` (8), `project-detail-*` (8), `journal-empty-*` (8), `not-found-*` (8) — 1440/390 × ID/EN × light/dark; 320 px diperiksa tanpa overflow.
- `.tools/state/wave-26-revisi/journal-empty-*` (8) dan `not-found-*` (8) — screenshot revisi Jurnal/404 dengan tipografi, panel, CTA, count, dan landmark baru.
- Diperiksa langsung: journal revisi 1440/390 ID light (heading heavy uppercase, panel border-y, CTA bergaris, count 00), 404 revisi 1440 ID light, serta index/detail dari matriks sebelumnya.

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 26.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 1]`; 9 file `M` untuk revisi: `docs/agents/wave-26-tukang-handoff.md`, `src/components/public-message-state.tsx`, `src/lib/editorial-classes.ts`, `src/modules/projects/components/home-projects-section.tsx`, `src/modules/projects/components/project-list.tsx`, `src/routes/journal.index.tsx`, `src/routes/projects.$slug.tsx`, `tests/api/project-order-delete.spec.ts`, dan `tests/api/wave-26.spec.ts`. Tidak ada file untracked baru pada revisi.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 26.

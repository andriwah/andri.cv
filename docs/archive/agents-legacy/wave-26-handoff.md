# Wave 26 — Projects, Jurnal, 404, copy audit, dan cleanup

Status: **siap dikerjakan coder/tukang**, 8 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline `7f5e316` (Wave 25). Wave ini menata ulang halaman non-Home dengan sistem editorial Home, lalu menutup copy audit dan cleanup.

## Keputusan

1. **Projects index/detail dan Jurnal memakai sistem visual Home**: navigation, skip link, footer signature, heading display, kicker, garis editorial, dan `NoImagePlaceholder`.
2. **Projects index** menampilkan **semua proyek terbit** dalam grid kartu yang sama dengan Home (tanpa batas 4), memakai data CMS termasuk Website/GitHub. Empty state punya heading, deskripsi, dan dua jalan keluar.
3. **Project detail** memakai header artikel editorial, cover atau wireframe, ringkasan, link Website/GitHub dari CMS, body, dan footer situs; state not-found/unavailable ditata konsisten.
4. **Jurnal** tetap tanpa model konten; hanya empty state yang ditata ulang dengan kicker/heading/deskripsi/links yang lebih natural.
5. **404 generik** full-screen terpusat: angka 404 besar, heading/deskripsi baru, tautan Home/Projects; noindex. Project not-found memakai konten yang konsisten.
6. **Copy audit** diambil dari [portfolio-copy-audit.md](./portfolio-copy-audit.md); hanya tabel “Diterapkan di Wave 26” yang diubah. CMS/personal content dan placeholder Lorem tidak diubah.
7. **Tidak ada migrasi DB** pada wave ini. `featured` internal tetap untuk kompatibilitas; penghapusan kolomnya adalah cleanup migrasi terpisah agar tidak mencampur perubahan data dengan restyle/copy.
8. **Aset:** `indonesia-map.svg`, favicon, dan fonts tetap; dummy image sudah tidak ada. Jangan membuat dummy baru.

## Desain per halaman

### Projects index

- Shell: skip link, `PublicNavigation` (`activePage="projects"`), `main`, `PublicFooter`.
- Header: kicker `projects_archive_kicker` (“Arsip proyek”/“Project archive”) + jumlah `NN`; `h1` memakai skala display `projects_heading` (uppercase); deskripsi dari `profile.projectsDescription[locale]` atau `lorem_long`, max-width nyaman.
- Daftar: grid dua kolom desktop / satu kolom mobile berisi **semua** proyek terbit, memakai `HomeProjectCardView` (kartu Home) atau varian shared yang sama; cover CMS atau `NoImagePlaceholder`, judul/ringkasan, nomor, link Website/GitHub sesuai toggle CMS, dan tautan ke detail.
- Empty state: panel editorial dengan heading/deskripsi/links baru; tidak ada kartu palsu di halaman ini.
- Unavailable: pesan error yang jelas, bukan empty state.
- Jangan melakukan fetch baru; gunakan `projects` dari loader.

### Project detail

- Shell + skip link + navigation + `PublicFooter`.
- Header: kicker `project_label` + locale, judul display, ringkasan, cover/NoImage, link Website/GitHub dari CMS (hanya yang URL + toggle aktif).
- Body: `ProjectContent` tetap; lebar baca nyaman, garis/heading konsisten.
- Footer artikel: tautan `all_projects`/“Semua proyek”; situs footer di bawah.
- Not-found/unavailable: gunakan komponen state terpusat/editorial yang sama dengan 404; jangan teks polos.

### Jurnal

- Shell + skip link + navigation + `PublicFooter`.
- Kicker `journal_kicker` (“Catatan”/“Notes”); `h1` display `journal_nav` uppercase.
- Empty state: heading/deskripsi baru, links Home/Projects; panel/grid editorial; tidak ada placeholder artikel palsu.
- Tetap noindex seperti sekarang.

### 404

- Root `NotFoundPage`: full-screen `min-h-screen` grid center, background/teks token editorial; angka `404` display besar; heading/deskripsi baru; links Home/Projects; noindex.
- Gunakan `getLocale()` untuk link ber-locale; jangan `/projects` tanpa locale.
- Project route not-found memakai konten yang sama di dalam shell/navigation; unavailable memakai pesan error yang jelas.

## Copy dan cleanup

- Terapkan hanya tabel “Diterapkan di Wave 26” di [portfolio-copy-audit.md](./portfolio-copy-audit.md): `home_projects_view_all`, `projects_archive_kicker`, `projects_empty_heading/description` + links, `journal_kicker`, `journal_empty_*`, `journal_home_link`, `project_back`, `projects_unavailable`, `project_server_error`, dan `not_found_*`.
- Hapus key lama yang benar-benar tidak dipakai setelah grep (`selected_work`, key empty lama, `software_engineer`, `profile_location` bila yatim). Jangan hapus key CMS/admin yang masih dipakai.
- Hapus token sisa `--spacing-editorial-education-gap` dari `src/styles.css` setelah memastikan tidak dipakai.
- Jangan mengubah copy admin, placeholder Lorem, nama, tautan, atau klaim personal.
- Jangan mengubah `featured`/schema DB pada wave ini.

## Tes dan bukti

- Perbarui tes Projects index/detail untuk struktur baru (grid/kartu, empty state, link Website/GitHub, cover/no-image, footer), tetap memeriksa URL, data, SEO, aksesibilitas, dan tanpa overflow.
- Perbarui tes Jurnal untuk kicker/heading/empty copy/links/footer; noindex tetap.
- Tambah tes 404 generik: halaman terpusat, heading/deskripsi/links, noindex, locale benar; project not-found konsisten.
- Perbarui assertion teks `home_projects_view_all` di Home.
- Screenshot `.tools/state/wave-26/`: projects index empty/published, project detail, journal empty, 404 pada 1440/390, ID/EN, light/dark; periksa 320 px untuk overflow.
- Final regression: `bun run lint`, `typecheck`, `build`, **`test:api` penuh 3×**, `bunx prettier --check` file yang diubah, `./scripts/rtk git diff --check`, `bun run db:generate` (no changes). `bun run check` boleh gagal hanya karena `.claude/settings.local.json`.
- Tidak ada file migrasi baru; tidak ada push/deploy.

## Kriteria penerimaan

- Projects index/detail, Jurnal, dan 404 memakai sistem visual Home; navigation/footer/kicker/heading/garis konsisten.
- Projects index memuat semua proyek terbit, kartu CMS/no-image, link Website/GitHub sesuai data; empty state jelas dan punya CTA.
- Project detail menampilkan cover/NoImage, ringkasan, link CMS, body, footer; state gagal/not-found tertata.
- Jurnal empty state baru dengan copy yang lebih natural; noindex tetap.
- 404 terpusat, ukuran font proporsional, links ber-locale, noindex.
- Copy audit hanya mengubah item yang disetujui; key yatim/token education bersih; tidak ada perubahan data pribadi/placeholder.
- Semua gate lulus dan suite penuh stabil 3/3.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 26 pada branch codex/portfolio-rewrite (baseline commit 7f5e316; Wave 25 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, .agents/skills/copywriting/SKILL.md, docs/agents/coding-standards.md, docs/agents/portfolio-cms-integration-plan.md, docs/agents/portfolio-copy-audit.md, docs/agents/wave-24-handoff.md, docs/agents/wave-25-handoff.md, dan docs/agents/wave-26-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, copywriting, dan coding-standards.

Keputusan Andri:
1. Projects index/detail dan Jurnal memakai sistem visual Home: navigation, skip link, PublicFooter, kicker/display heading, garis editorial, NoImagePlaceholder.
2. Projects index menampilkan semua proyek terbit dalam grid kartu Home (tanpa batas 4), data CMS + Website/GitHub; empty state punya heading/deskripsi/links.
3. Project detail memakai header artikel, cover/NoImage, ringkasan, link Website/GitHub CMS, body, footer; state not-found/unavailable tertata.
4. Jurnal tanpa model konten: kicker/heading/empty state baru, links, footer, noindex.
5. 404 generik full-screen terpusat dengan angka 404 besar, heading/deskripsi baru, links Home/Projects ber-locale, noindex; project not-found konsisten.
6. Copy: terapkan hanya tabel "Diterapkan di Wave 26" di docs/agents/portfolio-copy-audit.md. Jangan ubah CMS/personal content/placeholder Lorem/admin copy. Hapus key yatim + token --spacing-editorial-education-gap setelah grep.
7. Tidak ada migrasi DB; featured tetap untuk kompatibilitas; dummy image tidak dibuat.

Implementasi:
- projects.index/ProjectList: skip link + PublicFooter; kicker projects_archive_kicker + count; h1 display projects_heading; deskripsi profile.projectsDescription/lorem_long; grid semua proyek memakai HomeProjectCardView atau varian shared; empty state baru; unavailable error state; no fetch baru.
- project detail: shell/footer, NoImage, links CMS, footer all_projects; not-found/unavailable state konsisten.
- journal index: kicker journal_kicker, h1 journal_nav display, empty state baru, links, footer, noindex.
- __root NotFoundPage: centered full-screen 404, new copy, locale links; project not-found konsisten.
- messages/keys/copy per audit; cleanup token/key yatim; tests/screenshots wave-26; update Home view-all assertion.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh TIGA KALI, bunx prettier --check pada file yang diubah, ./scripts/rtk git diff --check, dan bun run db:generate (harus no changes). Pastikan suite stabil 3/3, tidak ada retry/pelemahan assertion. Tulis docs/agents/wave-26-tukang-handoff.md sesuai template dengan bukti visual, hasil gate aktual, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

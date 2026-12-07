# Wave 23 — Projects Home dari CMS: deskripsi, link, urutan, dan wireframe

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline `fe7178b` (Wave 22). Wave ini menghubungkan section `02` Home ke CMS proyek: deskripsi section, maksimal 4 kartu sesuai urutan CMS, link Website/GitHub dengan toggle, dan placeholder wireframe tanpa dummy WebP.

## Keputusan

1. **Deskripsi section Projects** menjadi field CMS `projectsDescription` (ID/EN); default paragraf Lorem. Judul `PROYEK`/`PROJECTS` tetap.
2. **Home maksimal 4 kartu**, mengikuti urutan CMS (`publishedSortOrder`). `featured` tidak lagi memengaruhi pemilihan/urutan Home; semua proyek terbit tetap ada di halaman Projects.
3. **Kartu proyek tanpa data** (0 proyek) tetap 4 kartu wireframe `No image`; tidak ada tombol/link. Kartu placeholder tidak dapat diklik.
4. **Website/GitHub menjadi data proyek** dengan URL dan toggle tampil masing-masing. Tombol hanya tampil bila URL terisi dan toggle aktif; jika keduanya tidak tampil, baris aksi tidak dirender.
5. **Hapus** `home-project-01.webp` … `home-project-04.webp` dan semua referensinya; gunakan `NoImagePlaceholder` yang sudah ada.
6. **Tidak ada perubahan** pada halaman detail/indeks Projects selain konsekuensi data/tipe pada wave ini; restyle halaman Projects/Jurnal/404 tetap Wave 26.
7. **Tidak ada perubahan** pada Tech Stack/Experience/Contact/footer pada wave ini.

## Model data dan migrasi

- Tambah kolom pada tabel `projects`:
  - `draft_website_url` text nullable, `published_website_url` text nullable;
  - `draft_github_url` text nullable, `published_github_url` text nullable;
  - `draft_show_website` boolean not null default `true`, `published_show_website` boolean not null default `true`;
  - `draft_show_github` boolean not null default `true`, `published_show_github` boolean not null default `true`.
- Migrasi Drizzle + snapshot/journal; jalankan `db:migrate:test` dan `db:migrate` (dev).
- Validasi URL: website harus `https://` yang valid atau kosong; GitHub harus `https://github.com/...` atau kosong. URL kosong selalu menyembunyikan tombol, apa pun toggle-nya.
- `saveProjectDraft`: tulis link/toggle draft; `publishProject`: salin ke kolom published; `getProjectDraft` dan `listPublishedProjects`/`getPublishedProject` mengembalikan field tersebut.
- `featured` tetap disimpan untuk kompatibilitas, tetapi tidak dipakai untuk urutan Home. Cleanup field ini (jika benar-benar tak terpakai) ditunda ke Wave 26.

## Scope teknis

### Schema, admin, API

- `src/modules/projects/schemas.ts`: tambah field link/toggle pada `projectDraftFormSchema` dan `updateProjectSchema`; validasi URL server-side; jangan melemahkan validasi translasi yang ada.
- `project-admin-types.ts`: tambah field ke `ProjectFormValues` dan tipe error link-level; `project-admin-requests.ts`: load/save payload dan parsing error.
- `project-admin-editor.tsx`: tambah grup “Links” berisi Website URL, GitHub URL, checkbox “Tampilkan Website”, “Tampilkan GitHub”; tampilkan error per field; pertahankan form existing.
- `src/routes/api/admin/projects/$projectId.ts` dan server `projects.server.ts`: teruskan/validasi/simpan/publish field baru.
- `listPublishedProjects` dan `getPublishedProject` menambahkan `websiteUrl`, `githubUrl`, `showWebsite`, `showGithub` dari kolom published.

### Public Home

- `home-projects.ts`:
  - `HomeProject` tambah empat field link/toggle.
  - `selectHomeProjects` mengembalikan `projects.slice(0, 4)` (API sudah mengurutkan `publishedSortOrder`); hapus prioritas `featured`.
- `home-project-card.tsx`:
  - Ganti fallback gambar dummy dengan `NoImagePlaceholder`; kartu placeholder memakai wireframe.
  - Aksi Website/GitHub hanya `<a>` jika URL + toggle; `target="_blank"` dan `rel="noreferrer"`; label existing. Jika tidak ada aksi, jangan render baris aksi. Hapus tombol disabled dan helper unavailable.
  - Kartu placeholder tidak punya link/aksi.
- `home-projects-section.tsx`: tambah prop `description`; ganti `m.home_projects_description` dengan prop. `PublicHome` mengirim `profile?.projectsDescription[locale].trim() || m.lorem_long`.
- `public-profile.tsx`: teruskan deskripsi; CTA “Lihat semua proyek” tetap.
- `messages`: tambah label admin link/toggle dan key yang diperlukan; hapus `home_project_action_unavailable`/`home_projects_description` bila tidak dipakai.

### Profil CMS

- `profileDraftSchema`: tambah `projectsDescription: localeTextSchema.default({ id: '', en: '' })`; `emptyProfileDraft` default kosong.
- `ProfileHomeFields` (atau grup translation Home): tambah input ID/EN untuk deskripsi section Projects dengan placeholder Lorem; update `profile-fields` bila perlu.
- Admin save/publish membawa field ini lewat content JSON (tidak perlu kolom DB baru).
- Fallback publik tetap `lorem_long` bila kosong.

### Aset dan tes

- Hapus `public/home-project-01.webp`–`04.webp` dan semua referensi; pastikan tidak ada `home-project-*.webp` di source/tests.
- Tes admin: simpan/publish URL + toggle, validasi URL invalid, isolasi draft/publikasi.
- Tes Home: 4 kartu maksimal, urutan CMS (termasuk proyek `featured` yang berada di urutan belakang tidak naik), placeholder 4 wireframe tanpa aksi, link tampil/hilang sesuai URL+toggle, deskripsi CMS dan fallback Lorem, tidak ada dummy WebP.
- Tes Projects: halaman daftar tetap menampilkan semua proyek terbit.
- Screenshot `.tools/state/wave-23/`: section Projects kosong/terbit, kartu dengan link, dan kartu tanpa link pada 1440/768/390/320, ID/EN, light/dark.
- Pertahankan seluruh tes auth/SEO/media/Wave 10–22.

## Kriteria penerimaan

- Deskripsi section Projects berasal dari CMS; kosong → Lorem.
- Home menampilkan maksimal 4 proyek terbit sesuai urutan CMS; proyek ke-5 dan seterusnya hanya di halaman Projects.
- Kartu placeholder 4 wireframe `No image`, tanpa tautan/aksi; tidak ada dummy WebP.
- Website/GitHub tampil hanya jika URL valid dan toggle aktif; URL kosong/toggle mati menyembunyikan tombol; tidak ada tautan mati.
- Publish menyalin link/toggle draft ke publikasi; perubahan draft tidak bocor ke publik.
- Admin dapat menyimpan dan mempublish link/toggle; validasi URL server-side berjalan.
- Tidak ada perubahan schema/API/CSS/Section lain di luar scope; enam SVG untracked tetap.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bun run db:migrate:test`, `bun run db:migrate` (dev), `bunx prettier --check` file yang diubah, `./scripts/rtk git diff --check`.
- `bun run check` lokal boleh tetap gagal hanya karena `.claude/settings.local.json`; laporkan aktual.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 23 pada branch codex/portfolio-rewrite (baseline commit fe7178b; Wave 22 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/portfolio-cms-integration-plan.md, docs/agents/wave-22-handoff.md, dan docs/agents/wave-23-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, dan coding-standards.

Keputusan Andri:
1. Deskripsi section Projects dari CMS (projectsDescription ID/EN); kosong default Lorem. Judul tetap.
2. Home maksimal 4 kartu mengikuti urutan CMS publishedSortOrder; featured tidak memengaruhi Home. Semua proyek terbit tetap di halaman Projects.
3. Default 4 kartu wireframe No image tanpa tombol/link; hapus home-project-01..04.webp.
4. Website/GitHub disimpan per proyek dengan URL + toggle tampil; tombol hanya muncul jika URL valid dan toggle aktif; jika tidak ada, tidak ada baris aksi.
5. Tidak mengubah halaman detail/indeks Projects di luar tipe/data; restyle halaman tetap Wave 26.

Implementasi:
- Migrasi Drizzle: tambah draft/published website_url, github_url, show_website, show_github pada projects (show default true); snapshot/journal; db:migrate:test dan db:migrate.
- Schema: projectDraftFormSchema/updateProjectSchema tambah field; validasi URL website https dan GitHub https://github.com; server save/publish/get/list membawa field; getProjectDraft & listPublishedProjects/getPublishedProject mengembalikan field.
- Admin: ProjectFormValues/types/requests/editor dapat load/save URL+toggle dan menampilkan error; label messages.
- Public: HomeProject + selectHomeProjects slice 4 tanpa featured; home-project-card memakai NoImagePlaceholder dan link hanya jika URL+toggle; placeholder tanpa aksi; home-projects-section menerima description; public-profile mengirim profile.projectsDescription[locale] atau m.lorem_long; profileDraftSchema/emptyProfileDraft/ProfileHomeFields tambah projectsDescription.
- Hapus dummy home-project-*.webp dan referensinya; perbarui project-order-delete test dari featured-priority menjadi CMS-order; perbarui assertion kartu placeholder/link dan tes project admin.
- Screenshot section Projects kosong/terbit + kartu link/no-link 1440/768/390/320 ID/EN light/dark di .tools/state/wave-23/.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bun run db:migrate:test, bun run db:migrate (dev), bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-23-tukang-handoff.md sesuai template dengan bukti migrasi, link/toggle, urutan, screenshot, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

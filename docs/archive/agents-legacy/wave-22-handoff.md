# Wave 22 — CMS Hero, logo, peta, About, dan pembersihan profil

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline `aef53a5` (Wave 21). Ini wave pertama dari [rencana integrasi CMS](./portfolio-cms-integration-plan.md); fokus pada area atas Home plus data lama yang dihapus.

## Keputusan

1. **Header/footer logo** berasal dari CMS; fallback teks **Lorem Ipsum** (bukan nama profil/ANDRI). Mode Gambar tanpa media juga jatuh ke teks Lorem.
2. **Hero** memakai field CMS yang sudah ada: `homeDisplayTitle`, `headline`, `intro`, `publicIdentity`, `publicCountry`, `countryFlagCode`. Teks kosong memakai `Lorem Ipsum` singkat/paragraf; flag default `ID`.
3. **Peta Indonesia menjadi media CMS:** kolom baru `home_map_media_id`; default `/indonesia-map.svg`; media upload memakai kind `home_image`.
4. **Dua gambar hero** memakai media CMS; jika kosong/gagal, tampil wireframe **No image**, bukan dummy WebP.
5. **About** berjudul tetap **About Me** / **Tentang Saya**; deskripsi memakai `contribution`/`intro` yang sudah ada, dengan fallback Lorem.
6. **Hapus sepenuhnya:** `education`, `stack`, `fullStackSince` dari schema, admin, tes, messages, dan JSON lama. Section pendidikan tidak ada lagi.
7. **Hapus** `dummy-image-grid-4.webp`, `dummy-image-grid-8.webp`, dan referensinya. `indonesia-map.svg` tetap; enam SVG sumber Andri tetap untracked.
8. **Tidak ada perubahan** pada Projects, Tech Stack, Experience, Contact, footer signature, halaman project/jurnal/404 pada wave ini.

## Scope teknis

### Database dan schema

- Migrasi Drizzle:
  - Tambah `home_map_media_id` (uuid, nullable, FK `media_assets.id`) pada `profile_drafts` dan `profile_publications`; update `src/database/schema.ts`.
  - Bersihkan JSON lama: `content = (content - 'education') - 'stack' - 'fullStackSince'` untuk dua tabel. Pastikan migrasi idempoten/aman bila key tidak ada.
- `profileDraftSchema`: hapus `education`, `stack`, `fullStackSince`; sesuaikan default dan validasi. `profileAdminDraftSchema`/`profileDraftInputSchema`: tambah `homeMapMediaId`.
- `ProfileMediaReferences`: tambah `homeMapMediaId`.
- Profile server save/publish/read, preview, dan `scripts/media/cleanup-orphans.ts` harus membawa `homeMapMediaId`.

### Admin

- `ProfileHomeFields`: tambah media picker peta (kind `home_image`, label Peta Indonesia) dengan `data-testid`/label yang dapat diuji; placeholder/default map.
- `ProfileDetailsFields`: hapus seluruh blok Education dan field `stack`/`fullStackSince`; pertahankan contact email/LinkedIn/GitHub untuk CTA header. Ganti legend grup menjadi heading Contact yang jelas.
- Hapus komponen/ekspor `ProfileEducationFields` bila tidak dipakai.
- Pastikan field hero (display title, identity, country, flag, logo, dua gambar) tetap dapat diedit dan label/help menjelaskan default Lorem.
- Form admin tidak boleh menampilkan field yang dihapus; simpan/publish tetap valid.

### Public

- `PublicLogo`: fallback nama menjadi `m.lorem_short`; header dan footer memakai komponen yang sama.
- `PublicIdentityBadge`: identity/country kosong memakai `m.lorem_short`; flag fallback `ID`.
- `PublicIdentityMap`: terima `mapMediaId` + `isPreview`; gunakan `/api/media/<id>` (atau admin preview) bila ada, selain itu `/indonesia-map.svg`. Tetap dekoratif (`aria-hidden`, alt kosong).
- `PublicHome`:
  - Judul hero fallback `m.lorem_short`; headline/role/intro fallback `m.lorem_short`/`m.lorem_long`; hindari teks kosong pada badge dan baris role/employer/period.
  - Dua gambar hero: jika media tidak ada atau gagal, render `NoImagePlaceholder`; hapus referensi file dummy.
  - About: judul dari `m.about_heading` yang diubah; deskripsi/lead/role/period/intro memakai fallback masing-masing; pastikan judul `Tentang Saya` tidak terpotong (sesuaikan max-width/`text-balance` bila perlu).
  - Teruskan `mediaReferences.homeMapMediaId` ke peta.
- Buat komponen bersama `src/components/no-image-placeholder.tsx`: wireframe (border putus-putus/token editorial), label `Tanpa gambar`/`No image`, ukuran mengikuti container; dipakai hero sekarang dan kartu proyek pada wave berikutnya. Tambah key `no_image_label`.

### Messages

- Ubah `about_heading`: `Tentang Saya` / `About Me`.
- Tambah `lorem_short` (`Lorem Ipsum`), `lorem_long` (satu paragraf Lorem), `no_image_label`, `profile_map_heading`.
- Hapus key education/stack/fullStack yang tidak lagi dipakai (grep dulu); pertahankan key lain. Jangan edit `src/paraglide/` manual.

### Tes dan bukti

- Perbarui fixture: hapus education/stack/fullStackSince; tambah `homeMapMediaId` null di default.
- Uji admin: field map dapat disimpan; publish membawa map; draft map tidak bocor ke publik.
- Uji publik: default map saat kosong; map terbit saat diunggah; logo fallback Lorem; judul/hero/About fallback Lorem; tidak ada pendidikan; no-image pada hero tanpa media; About title ID/EN.
- Screenshot `.tools/state/wave-22/`: header/logo, hero, peta, About, hero images pada 1440/390, ID/EN, light/dark, state kosong/terbit.
- Pertahankan seluruh tes auth, isolasi draft, publish, SEO, media, dan section lain.

## Kriteria penerimaan

- Logo header/footer menampilkan data CMS; jika tidak ada, teks `Lorem Ipsum`. Gambar logo fallback ke teks.
- Hero title/description/badge/job/country memakai CMS; field kosong menampilkan Lorem, bukan kosong atau "ANDRI".
- Peta memakai media CMS bila ada; default `/indonesia-map.svg`; tidak ada gambar dummy.
- Dua gambar hero tanpa media menampilkan wireframe No image; tidak ada referensi dummy WebP.
- About berjudul `Tentang Saya`/`About Me`, deskripsi dari CMS dengan fallback Lorem; tidak ada education di UI/admin/API/schema.
- JSON lama yang masih memiliki education/stack/fullStackSince dimigrasikan bersih; aplikasi membaca data lama tanpa error.
- Tidak ada perubahan schema/CMS/API di luar scope; enam SVG untracked tetap.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` file yang diubah, `./scripts/rtk git diff --check`, dan `bun run db:migrate:test`.
- `bun run check` lokal boleh tetap gagal hanya karena `.claude/settings.local.json`; laporkan hasil aktual dan jangan ubah konfigurasi tooling.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 22 pada branch codex/portfolio-rewrite (baseline commit aef53a5; Wave 21 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/portfolio-cms-integration-plan.md, docs/agents/wave-21-handoff.md, dan docs/agents/wave-22-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, dan coding-standards.

Keputusan Andri:
1. Logo header/footer dari CMS; fallback teks "Lorem Ipsum" (bukan nama profil/ANDRI). Gambar logo yang tidak ada fallback ke teks.
2. Hero memakai CMS: homeDisplayTitle, headline, intro, publicIdentity, publicCountry, countryFlagCode. Teks kosong memakai Lorem singkat/paragraf; flag default ID.
3. Peta menjadi media CMS: tambah kolom home_map_media_id di profile_drafts/profile_publications (kind home_image); default /indonesia-map.svg.
4. Dua gambar hero memakai media CMS; tanpa media tampil wireframe "No image", bukan dummy WebP.
5. About berjudul "About Me"/"Tentang Saya"; deskripsi dari contribution/intro dengan fallback Lorem.
6. Hapus education, stack, fullStackSince dari schema/admin/tes/messages dan strip dari JSON lama lewat migrasi.
7. Hapus dummy-image-grid-4.webp, dummy-image-grid-8.webp, dan referensinya. Jangan hapus indonesia-map.svg atau enam SVG untracked Andri.

Implementasi:
- Migrasi Drizzle: tambah home_map_media_id (uuid nullable FK media_assets) di profile_drafts dan profile_publications; UPDATE content = (content - 'education') - 'stack' - 'fullStackSince'. Update src/database/schema.ts.
- Schema: hapus education/stack/fullStackSince; tambah homeMapMediaId pada profileAdminDraftSchema/profileDraftInputSchema dan ProfileMediaReferences. Update profile server save/publish/read, preview, dan scripts/media/cleanup-orphans.ts.
- Admin: tambah media picker peta (home_image) di ProfileHomeFields; hapus blok Education, field stack/fullStackSince, dan komponen ProfileEducationFields; pertahankan contact email/LinkedIn/GitHub untuk header.
- Public: PublicLogo fallback m.lorem_short; PublicIdentityBadge fallback Lorem + flag ID; PublicIdentityMap terima mapMediaId/isPreview dengan default /indonesia-map.svg; PublicHome fallback judul/headline/intro/badge/role/period dengan Lorem; hero images memakai NoImagePlaceholder baru; About memakai about_heading baru dan fallback Lorem; teruskan homeMapMediaId.
- Buat src/components/no-image-placeholder.tsx dengan wireframe dan label no_image_label; gunakan di dua gambar hero.
- Messages: ubah about_heading; tambah lorem_short, lorem_long, no_image_label, profile_map_heading; hapus key education/stack/fullStack yang tidak dipakai setelah grep. Jangan edit src/paraglide manual.
- Tests: sesuaikan fixture; uji admin map save/publish, default map, map terbit tidak bocor dari draft, logo/hero/About fallback Lorem, no-image hero, tidak ada education; screenshot header/hero/about/map di .tools/state/wave-22/.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bun run db:migrate:test, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-22-tukang-handoff.md sesuai template dengan bukti migrasi, screenshot, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

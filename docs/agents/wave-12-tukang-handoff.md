# Handoff tukang — Wave 12

Tanggal: 5 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline Wave 12: `54f8119` · HEAD saat mulai revisi: `54f8119`

Status: revisi audit selesai dan diserahkan kembali; belum commit, push, atau deploy.

## Ringkasan

Wave 12 menghapus route terpisah `/about`, menyederhanakan navigasi publik menjadi 3 rute (Home/Beranda, Projects/Proyek, Journal/Jurnal), dan menata ulang Section 2 (`#about`) di Beranda menjadi grid 2 kolom (`col-span-4` judul kiri atas sejajar dengan `col-span-8` teks kanan) dengan fallback Lorem ipsum saat profil belum diterbitkan.

## Perubahan utama

- **Penghapusan route `/about`:**
  - `src/routes/about.tsx` dihapus; `src/routeTree.gen.ts` diregenerasi tanpa `/about`.
  - Pattern `/about` dihapus dari `vite.config.ts`.
  - Entri `/id/about` dan `/en/about` dihapus dari `src/modules/seo/sitemap.server.ts`.
  - Key `about_nav` dan `seo_about_title` dihapus dari `messages/id.json` dan `messages/en.json` (`about_heading` dipertahankan); `src/paraglide/` diregenerasi.
  - Komponen `PublicAbout` dihapus dari `src/modules/profile/components/public-profile.tsx`, dan aturan `.editorial-about-page*` serta `.editorial-about-copy > a` dihapus dari `src/styles.css`.
- **Navigasi 3 rute (`src/modules/profile/components/public-navigation.tsx`):** `'about'` dihapus dari `PublicPage`, `pagePath`, dan `navItems`.
- **Section `#about` 2 kolom & fallback (`src/modules/profile/components/public-profile.tsx`, `src/styles.css`):**
  - Blok label `02` dan `<Link to="/about">` dihapus.
  - `#about` memakai grid 12 kolom (`col-span-4` untuk `<h2 id="about-title">` rata kiri atas, `col-span-8` untuk `.editorial-about-copy`; menumpuk 1 kolom pada `<= 760px`).
  - `.editorial-lead` memakai sans-serif tebal (`clamp(1.25rem, 2.2vw, 2rem)`, `font-weight: 650`, `letter-spacing: -0.03em`, `line-height: 1.24`).
  - Saat `profile === null`, kolom kanan menampilkan 1 paragraf lead Lorem ipsum + 3 paragraf isi Lorem ipsum.
- **Tes (`tests/api/wave-12.spec.ts` & pembaruan regresi):** memverifikasi `/id/about` dan `/en/about` mengembalikan 404, bebas dari `sitemap.xml`, nav hanya 3 rute, tata letak 2 kolom `#about`, fallback Lorem ipsum tanpa overflow, serta memperbarui `profile.spec.ts`, `media.spec.ts`, `seo.spec.ts`, `projects.spec.ts`, `project-order-delete.spec.ts`, dan `wave-10.spec.ts`.

## Bukti pengujian revisi sebelumnya (sebelum temuan grid audit)

| Pemeriksaan                 | Hasil aktual                                                               |
| --------------------------- | -------------------------------------------------------------------------- |
| `bun run check`             | Lulus — semua berkas sesuai Prettier.                                      |
| `bun run typecheck`         | Lulus — Paraglide terkompilasi dan `tsc --noEmit` keluar 0.                |
| `bun run lint`              | Lulus — ESLint tanpa error/warning.                                        |
| `bun run build`             | Lulus — Vite membangun client dan server.                                  |
| `bun run db:migrate:test`   | Lulus — migrasi diterapkan pada `andri_test`.                              |
| `bun run test:api`          | Lulus — **32/32 tes** (termasuk `tests/api/wave-12.spec.ts`).              |
| `bun run db:verify:restore` | Lulus — restore DB & media sintetis terverifikasi sebelum/sesudah restart. |
| `git diff --check`          | Lulus — tidak ada whitespace error.                                        |

## Screenshot lokal (`.tools/state/wave-12/`)

- `.tools/state/wave-12/about-desktop-1440.png`
- `.tools/state/wave-12/about-mobile-390.png`

## Status Git revisi sebelumnya

- Branch: `codex/portfolio-rewrite`
- Belum commit, push, atau deploy; siap untuk audit mandor.

## Revisi visual Wave 12 (5 Desember 2026)

1. **Hapus divider di Beranda (`public-profile.tsx`):** `border-b`/`border-t` pada `.editorial-hero`, `#about`, `.editorial-work`, `.editorial-empty`, `.editorial-project-grid`, `.editorial-project`, `.editorial-facts`, dan `.editorial-contact` dihapus (bingkai `No image`, chip stack, dan kontrol tetap dipertahankan).
2. **Urutan Section `01` About & `02` Selected work (`public-profile.tsx`):** `<section id="about">` dipindah tepat di bawah `.editorial-hero` dan di atas `#work` dengan nomor `01` di kolom kiri atas `#about-title`, sedangkan `#work` memakai nomor `02`.
3. **Tipografi Section About (`src/styles.css`):** `.editorial-about h2` memakai `font-weight: 850`, `clamp(2.75rem, 5vw, 4.75rem)`, `line-height: 0.86`, `letter-spacing: -0.06em`, `max-width: 8ch`, `text-transform: uppercase`; `.editorial-lead` memakai `clamp(1.25rem, 2.1vw, 1.9rem)`, `font-weight: 650`, `margin-bottom: 1.5rem`; paragraf isi `0.95rem`, `line-height: 1.65`, `max-width: 60ch`.
4. **Hapus tombol `Lihat proyek` di `ProjectSection` (`public-profile.tsx`, `src/styles.css`):** link `view_projects` pada `#work` beserta aturan `.editorial-section-heading > a` dihapus.
5. **Tes (`tests/api/wave-12.spec.ts`):** memverifikasi `#about` di atas `#work`, nomor `01` & `02`, `fontWeight` `#about-title` >= 700, tidak ada link `Lihat proyek`/`View projects` di `#work`, dan tidak ada `border-top`/`border-bottom` pada `#about` & `#work`.

## Revisi visual lanjutan Wave 12 (5 Desember 2026)

1. **Rapatkan jarak vertikal antar-section (`public-profile.tsx`):** `.editorial-hero` memakai `pb-[clamp(1.5rem,3vw,2.25rem)]`, `#about`/`#work`/`.editorial-facts`/`.editorial-contact` memakai `py-[clamp(2rem,4vw,3.5rem)]`, `.editorial-section-label` di `#work` memakai `mb-[clamp(1rem,2vw,1.75rem)]`, dan `.editorial-section-heading` memakai `mb-6`.
2. **Besarkan ukuran font `ABOUT ANDRI` / `TENTANG ANDRI` (`src/styles.css`):** `.editorial-about h2` dinaikkan menjadi `clamp(3.25rem, 6.2vw, 6.2rem)`, `font-weight: 850`, `line-height: 0.84`, `letter-spacing: -0.07em`, `max-width: 8ch`.
3. **Deskripsi About `flex-end` dengan gap estetik (`public-profile.tsx`, `src/styles.css`):** `#about` memakai `flex items-start justify-between gap-[clamp(2.5rem,6vw,7rem)]` (`max-[760px]:flex-col max-[760px]:gap-6`), blok kiri `shrink-0`, dan `.editorial-about-copy` memakai `ml-auto w-full max-w-[40rem] text-left`; sisa `border-top` pada `.editorial-facts-content p` dan `.editorial-about-lead` yatim dibersihkan.
4. **Tes (`tests/api/wave-12.spec.ts`):** memverifikasi `fontSize` `#about-title` >= 64 px, `copyBox.left >= titleBox.right + 40`, dan `Math.abs(aboutBox.right - copyBox.right) <= 24` pada `1440 px`.

## Revisi temuan audit grid gambar (5 Desember 2026)

### Cakupan

- Mengaktifkan gambar fallback Home dari SVG dummy Andri melalui WebP ringan; foto CMS publik tetap prioritas setelah publish, sedangkan foto draft tetap privat.
- Mempertahankan grid 4:8, menetapkan tinggi desktop `clamp(14rem,24vw,22rem)`, gap 16 px desktop/12 px mobile, serta proporsi gambar 4:3 pada ponsel.
- Di luar scope: mengubah aset sumber SVG, data personal, aturan publish, route, atau desain section lain. Tidak ada penyimpangan dari audit.

### Perubahan revisi ini

| File                                                | Perubahan dan alasan                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/modules/profile/components/public-profile.tsx` | Slot grid 4/8 menampilkan WebP fallback dekoratif dengan `alt=""`/`aria-hidden`; gambar CMS terbit tetap memakai alt bilingual. Tinggi desktop disamakan pada semua slot, object-fit center menjaga subjek, dan gap berubah dari 0 ke 16 px desktop/12 px mobile.                                                                                |
| `public/dummy-image-grid-4.webp`                    | Turunan raster 750×750 dari SVG sumber 4,491,062 byte; 51,168 byte (sekitar 98.9% lebih ringan).                                                                                                                                                                                                                                                 |
| `public/dummy-image-grid-8.webp`                    | Turunan raster 1146×750 dari SVG sumber 5,183,760 byte; 54,834 byte (sekitar 98.9% lebih ringan).                                                                                                                                                                                                                                                |
| `tests/api/wave-12.spec.ts`                         | Menambah tes sumber fallback, alt dekoratif, gambar draft tidak publik, sumber gambar setelah publish beserta alt ID/EN, ukuran clamp, grid 4:8, gap, rasio susun mobile, natural width, dan overflow. Tes membuat dua media sintetis di `andri_test`, mengembalikan snapshot profil, lalu menghapus media dengan respons sukses yang diperiksa. |
| `tests/api/wave-11.spec.ts`                         | Mengganti assertion placeholder `No image` yang sudah tidak sesuai dengan assertion dua fallback image beserta source dan alt kosong. Perubahan diperlukan setelah suite penuh menemukan selector lama masih mengunci perilaku yang telah diganti.                                                                                               |
| `.agents/skills/coder-tukang/LESSONS.md`            | Menambahkan pelajaran berdasarkan temuan nyata: saat empty-state berganti menjadi fallback media, perbarui assertion lama dan verifikasi source/alt, prioritas CMS, geometri, tema, dan breakpoint.                                                                                                                                              |

SVG sumber `public/dummy-image-grid-4.svg` dan `public/dummy-image-grid-8.svg` tetap utuh. Turunan WebP dirasterisasi dari keseluruhan SVG pada dimensi intrinsic-nya sehingga clipping dan komposisi sumber tetap terjaga. Build menyalin keduanya ke `dist/client/`.

### Bukti temuan dan visual

| Temuan/invariant                                                   | Bukti                                                                                                                                                                                     |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fallback tampil saat tidak ada publikasi; konten draft tidak bocor | `tests/api/wave-12.spec.ts`: dua WebP dummy tampil sebelum publish dan tetap tampil setelah PUT draft; setelah publish, `src` menjadi `/api/media/<id>`.                                  |
| Media terbit menggantikan dummy dan alt mengikuti bahasa           | Tes yang sama membuka `/id` dan `/en`, memeriksa source kedua gambar, alt ID/EN, dan `naturalWidth > 0`.                                                                                  |
| Geometri, gap, mobile stacking, dan overflow                       | Assertion browser pada lebar 1440/768/390 px memeriksa span 4/8, tinggi clamp desktop, gap 16/12 px, mobile 4:3, serta `scrollWidth <= clientWidth`.                                      |
| Tema dan crop                                                      | Keenam screenshot fallback terang/gelap diperiksa visual: gambar pertama terbaca penuh dan tulisan pada gambar kedua terlihat; tidak ada overflow atau gambar kosong.                     |
| Berat aset                                                         | 4,491,062 → 51,168 byte (−98.86%, 87.8× lebih kecil); 5,183,760 → 54,834 byte (−98.94%, 94.5× lebih kecil). Ukuran diverifikasi dengan `wc -c`; dimensi output diverifikasi dengan Sharp. |

Screenshot grid fallback di `.tools/state/wave-12/`:

- 1440 px: [terang](../../.tools/state/wave-12/grid-1440-light.png), [gelap](../../.tools/state/wave-12/grid-1440-dark.png)
- 768 px: [terang](../../.tools/state/wave-12/grid-768-light.png), [gelap](../../.tools/state/wave-12/grid-768-dark.png)
- 390 px: [terang](../../.tools/state/wave-12/grid-390-light.png), [gelap](../../.tools/state/wave-12/grid-390-dark.png)
- Screenshot About terdahulu tetap ada: `about-desktop-1440.png` dan `about-mobile-390.png`.

### Pemeriksaan revisi audit

Setiap package gate dijalankan melalui `./scripts/rtk bypass bun run <script>` sesuai instruksi repo; migrasi dan Playwright memakai konfigurasi test lokal.

| Perintah                                | Hasil aktual                                                                                                                |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                         | LULUS · exit 0 · Prettier memeriksa seluruh repo.                                                                           |
| `bun run typecheck`                     | LULUS · exit 0 · Paraglide compile dan `tsc --noEmit`.                                                                      |
| `bun run lint`                          | LULUS · exit 0 · ESLint tanpa error/warning.                                                                                |
| `bun run build`                         | LULUS · exit 0 · client/server Vite build; WebP fallback disalin ke `dist/client/`.                                         |
| `bun run db:migrate:test`               | LULUS · exit 0 · migrasi diterapkan ke test database.                                                                       |
| `bun run test:api`                      | LULUS · exit 0 · **33/33** Playwright API/E2E. Tes media fallback/publish dan Wave 11 ikut lulus.                           |
| `bun run db:verify:restore`             | LULUS · exit 0 · backup sintetik dipulihkan ke scratch database/upload; HTML dan byte gambar lolos sebelum/sesudah restart. |
| `./scripts/rtk bypass git diff --check` | LULUS · exit 0 · tidak ada whitespace error.                                                                                |

Output dev server memuat peringatan hydration atas atribut `bis_*` yang disuntikkan ekstensi browser, sama dengan kondisi yang dicatat audit; tidak menyebabkan kegagalan tes.

### Status akhir revisi audit

- Branch: `codex/portfolio-rewrite` · HEAD sebelum revisi: `54f8119` · tidak commit, push, atau deploy.
- `git status --short --branch` setelah revisi:

  ```text
  ## codex/portfolio-rewrite...origin/codex/portfolio-rewrite
   M .agents/skills/coder-tukang/LESSONS.md
   M messages/en.json
   M messages/id.json
   M src/modules/profile/components/public-navigation.tsx
   M src/modules/profile/components/public-profile.tsx
   M src/modules/seo/sitemap.server.ts
   M src/routeTree.gen.ts
   D src/routes/about.tsx
   M src/styles.css
   M tests/api/media.spec.ts
   M tests/api/profile.spec.ts
   M tests/api/project-order-delete.spec.ts
   M tests/api/projects.spec.ts
   M tests/api/seo.spec.ts
   M tests/api/wave-10.spec.ts
   M tests/api/wave-11.spec.ts
   M vite.config.ts
  ?? docs/agents/wave-12-audit.md
  ?? docs/agents/wave-12-tukang-handoff.md
  ?? public/dummy-image-grid-4.svg
  ?? public/dummy-image-grid-4.webp
  ?? public/dummy-image-grid-8.svg
  ?? public/dummy-image-grid-8.webp
  ?? tests/api/wave-12.spec.ts
  ```

- Perubahan lain pada navigasi/About dan file terkait tercatat sebelum revisi ini dan tetap dipertahankan. SVG sumber serta audit mandor adalah aset/dokumen yang sudah ada di worktree; revisi ini hanya menambah turunan WebP dan memperbarui handoff tukang.
- Profil test dipulihkan oleh fixture; media sintetis Wave 12 berhasil dihapus dengan respons HTTP 200. Tidak ada perubahan pada database development atau file upload development.
- Tidak ada hal terbuka dalam temuan Wave 12 yang ditangani revisi ini. Siap untuk audit ulang mandor dan berhenti di Wave 12.

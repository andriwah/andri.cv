# Wave 12 — penghapusan route `/about`, penyederhanaan navigasi, dan desain section 2 About di Beranda

Status: handoff mandor untuk coder/tukang, 5 Desember 2026. Branch kerja `codex/portfolio-rewrite`; baseline `af8fa95` (Wave 11 lulus audit).

## Tujuan dan keputusan yang disetujui Andri

1. **Hapus route/halaman terpisah `/about` (`/id/about` dan `/en/about`):** halaman Tentang tidak lagi memiliki route tersendiri; permintaan ke `/id/about`, `/en/about`, maupun `/about` mengembalikan 404 dan tidak muncul di `sitemap.xml`.
2. **Menu navigasi menjadi `Beranda` (`Home`), `Proyek` (`Projects`), `Jurnal` (`Journal`):** hapus item `Tentang` / `About` dari `PublicNavigation` (baik bar desktop maupun kartu menu dropdown layar kecil).
3. **Section 2 About hanya di Beranda dan mengikuti referensi visual terbaru Andri:**
   - Hilangkan blok label terpisah `02 Tentang Andri` yang sebelumnya mendorong `<h2>` ke kolom kanan.
   - Susun section `#about` (`PublicHome`) sebagai **2 kolom sejajar atas**:
     - **Kolom kiri (`col-span-4` / ~35–38% di desktop `> 760px`, tumpuk atas di `<= 760px`):** murni judul display `<h2 id="about-title">` (`TENTANG ANDRI` / `ABOUT ANDRI`), bold uppercase condensed, rata kiri atas sejajar dengan baris pertama paragraf pembuka di kanan.
     - **Kolom kanan (`col-span-8` / ~62–65% di desktop `> 760px`):**
       1. **Paragraf pembuka besar tebal sans-serif** (`clamp(1.25rem, 2.2vw, 2rem)`, `font-weight: 650`, `line-height: 1.24`, `letter-spacing: -0.03em`, warna `var(--editorial-ink)`, tanpa Georgia serif) dengan jarak bawah sekitar `1.75rem`.
       2. **Paragraf-paragraf isi di bawahnya** (`0.95rem`–`1rem`, `line-height: 1.65`, warna `var(--editorial-body)`, jarak antar paragraf rapi `space-y-4`, `max-width: 60ch`).
   - **Data CMS vs fallback Lorem ipsum:**
     - Bila profil terbit tersedia: paragraf pembuka memakai `profile.contribution[locale]`, diikuti detail jabatan/pekerjaan saat ini (`current_role_label`: `profile.role[locale]`, `work_employment_period`) dan `profile.intro[locale]` bila relevan, **tanpa** `<Link to="/about">`.
     - Bila data dari API/CMS belum tersedia (`profile === null`): tampilkan **1 paragraf pembuka Lorem ipsum** bergaya tebal besar di atas **3 paragraf Lorem ipsum** bergaya isi normal seperti referensi gambar Andri (menggantikan pesan italic `"Profil lengkap belum diterbitkan."`).
4. **Admin preview & profil CMS tetap utuh:** editor `/admin/profile`, `/admin/profile/preview`, dan data profil terbit tetap berjalan sesuai alur draft/preview/publish.

## Scope perubahan

1. **Routing & lokalisasi URL:**
   - Hapus `src/routes/about.tsx`.
   - Hapus pattern `/about` (`/id/about`, `/en/about`) dari `urlPatterns` pada `vite.config.ts`.
   - Jalankan `bun run build` / build route generator agar `src/routeTree.gen.ts` terbarui tanpa `/about`.
2. **Komponen & styling:**
   - Di `src/modules/profile/components/public-navigation.tsx`: hapus `'about'` dari `PublicPage`, `pagePath`, dan `navItems`.
   - Di `src/modules/profile/components/public-profile.tsx`:
     - Hapus komponen `PublicAbout` (pertahankan `Link` untuk `ProjectSection`).
     - Rancang ulang section `#about` di `PublicHome` menjadi grid 2 kolom (`col-span-4` untuk `<h2 id="about-title">` di kiri dan `col-span-8` untuk konten kanan) sesuai referensi visual di atas, lengkap dengan fallback Lorem ipsum saat `profile === null` dan tanpa `<Link to="/about">`.
   - Di `src/styles.css`:
     - Hapus aturan CSS yatim `.editorial-about-page*` dan `.editorial-about-copy > a`.
     - Perbarui `.editorial-about`, `.editorial-about-copy h2`, dan `.editorial-about-copy .editorial-lead` (sans-serif tebal, rata kiri atas sejajar kolom kanan, bukan Georgia serif; warna `--editorial-ink` & `--editorial-body` agar terbaca di terang maupun gelap).
   - Di `messages/id.json` dan `messages/en.json`: hapus key yatim `about_nav` dan `seo_about_title` (pertahankan `about_heading`), lalu jalankan `bun run typecheck` (`i18n:compile`) untuk meregenerasi `src/paraglide/`.
3. **SEO & Sitemap:**
   - Di `src/modules/seo/sitemap.server.ts`: hapus `/id/about` dan `/en/about` dari `staticPages`.
4. **Penyesuaian & penambahan tes Playwright:**
   - Perbarui tes yang sebelumnya mengandalkan `/id/about`, `/en/about`, `.editorial-about-page`, atau link nav `Tentang`/`About`:
     - `tests/api/profile.spec.ts`: uji profil terbit & switch bahasa langsung di `/id` dan `/en` (serta pastikan akses `/id/about` dan `/en/about` mengembalikan 404).
     - `tests/api/media.spec.ts`: pindahkan verifikasi tautan unduh CV dari `/id/about` ke `/id`.
     - `tests/api/seo.spec.ts`: hapus ekspektasi metadata/trailing-slash `/about` dan pastikan `sitemap.xml` tidak memuat `/id/about` atau `/en/about`.
     - `tests/api/projects.spec.ts`: sesuaikan alur navigasi antar halaman publik menggunakan `/id/projects`, `/en/projects`, `/id/jurnal`, atau `/en/journal` (bukan `/about`).
     - `tests/api/project-order-delete.spec.ts`: sesuaikan `assertPublicNavigationTargets` (jumlah tautan nav utama sekarang `3`: Home, Projects, Journal) dan navigasi switch bahasa ke halaman publik aktif (`/projects` / `/jurnal`).
     - `tests/api/wave-10.spec.ts`: hapus assertion teks `'Tentang'` pada `.public-navigation-menu` dan pastikan hanya 3 tautan utama (`Beranda`, `Proyek`, `Jurnal`) yang tampil di menu.
     - Buat `tests/api/wave-12.spec.ts` (atau perluas tes terkait) untuk memverifikasi: (a) `/id/about` dan `/en/about` mengembalikan 404 dan tidak ada di `sitemap.xml`, (b) menu nav hanya punya 3 rute (`Beranda/Home`, `Proyek/Projects`, `Jurnal/Journal`), (c) pada desktop `1440px`, judul `#about-title` berada di kolom kiri sejajar atas dengan blok teks di kolom kanan (`#about` tanpa `<Link to="/about">`), dan (d) saat profil belum diterbitkan, section `#about` menampilkan lead tebal + paragraf isi Lorem ipsum tanpa horizontal overflow di desktop (`1440px`) dan mobile (`390px`), serta ambil screenshot verifikasi di `.tools/state/wave-12/`.

## Kriteria audit yang harus terbukti

- `src/routes/about.tsx`, `PublicAbout`, pattern `/about` di `vite.config.ts`, dan entri `/about` di `sitemap.server.ts` sudah dihapus.
- Navigasi publik di desktop dan menu mobile hanya menampilkan `Beranda` (`Home`), `Proyek` (`Projects`), dan `Jurnal` (`Journal`) ditambah CTA `Mari Bicara` (`Let’s Talk`), `ID | EN`, dan `ThemeToggle`.
- Section `#about` di Beranda memakai tata letak 2 kolom (judul `TENTANG ANDRI` / `ABOUT ANDRI` di kolom kiri, paragraf lead tebal sans-serif + paragraf isi di kolom kanan), tanpa link menuju `/about`; saat profil terbit ada, tampilkan data CMS; saat profil kosong (`profile === null`), tampilkan fallback Lorem ipsum (1 lead + 3 paragraf).
- Mengakses `/id/about` dan `/en/about` menghasilkan 404; `sitemap.xml` tidak berisi `/about`.
- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check` semuanya lulus.

## Pemeriksaan dan bukti serah terima

Jalankan seluruh gate wajib: `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check`. Simpan screenshot verifikasi section `#about` desktop (`1440px`) & mobile (`390px`) pada `.tools/state/wave-12/` (diabaikan Git) dan tulis `docs/agents/wave-12-tukang-handoff.md` berisi daftar file yang dihapus/diubah, hasil gate aktual, screenshot, dan status Git. Jangan commit, push, atau deploy; serahkan diff untuk audit mandor.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 12 pada branch codex/portfolio-rewrite, baseline af8fa95. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/mandor-workflow.md, docs/agents/coding-standards.md, dan docs/agents/wave-12-handoff.md.

Laksanakan Wave 12 sesuai kontrak terbaru:
1. [Hapus route terpisah /about] Hapus `src/routes/about.tsx`, pattern `/about` di `vite.config.ts`, entri `/id/about` dan `/en/about` di `src/modules/seo/sitemap.server.ts`, komponen `PublicAbout` di `src/modules/profile/components/public-profile.tsx`, serta CSS `.editorial-about-page*` dan `.editorial-about-copy > a` di `src/styles.css`.
2. [Sederhanakan navigasi] Di `PublicNavigation` (`src/modules/profile/components/public-navigation.tsx`), hapus `'about'` dari `PublicPage`, `pagePath`, dan `navItems` sehingga navigasi hanya berisi Home/Beranda, Projects/Proyek, dan Journal/Jurnal. Hapus key yatim `about_nav` dan `seo_about_title` dari `messages/id.json` dan `messages/en.json` (pertahankan `about_heading`).
3. [Tata letak Section 2 About di Beranda — src/modules/profile/components/public-profile.tsx & src/styles.css]
   - Hapus blok label terpisah `02 Tentang Andri` yang sebelumnya mendorong `<h2>` ke kolom kanan, dan hapus `<Link to="/about">`.
   - Susun `#about` menjadi grid 2 kolom pada desktop (`> 760px`, menumpuk 1 kolom pada `<= 760px`): kolom kiri (`col-span-4`) berisi murni `<h2 id="about-title">` (`TENTANG ANDRI` / `ABOUT ANDRI`) rata kiri atas sejajar baris pertama kolom kanan; kolom kanan (`col-span-8`) berisi 1 paragraf pembuka besar tebal sans-serif (`clamp(1.25rem, 2.2vw, 2rem)`, `font-weight: 650`, `line-height: 1.24`, `letter-spacing: -0.03em`, `color: var(--editorial-ink)`, bukan Georgia serif) lalu paragraf isi di bawahnya (`0.95rem`–`1rem`, `line-height: 1.65`, `color: var(--editorial-body)`, jarak antar paragraf rapi).
   - Jika profil terbit tersedia, isi dari data CMS (kontribusi sebagai lead, lalu jabatan/masa kerja & intro). Jika data profil dari API belum tersedia (`profile === null`), tampilkan 1 paragraf pembuka Lorem ipsum tebal + 3 paragraf isi Lorem ipsum di kolom kanan (menggantikan pesan italic "Profil lengkap belum diterbitkan.").
4. [Regenerasi & tes Playwright] Jalankan `bun run typecheck` dan `bun run build` agar `src/paraglide/` dan `src/routeTree.gen.ts` terbarui tanpa `/about`. Perbarui tes yang sebelumnya merujuk `/about` atau menu `Tentang`/`About` (`tests/api/profile.spec.ts`, `tests/api/media.spec.ts`, `tests/api/seo.spec.ts`, `tests/api/projects.spec.ts`, `tests/api/project-order-delete.spec.ts`, `tests/api/wave-10.spec.ts`), dan tambah verifikasi Wave 12 (`tests/api/wave-12.spec.ts`): `/id/about` dan `/en/about` mengembalikan 404 dan bebas dari `sitemap.xml`, menu nav hanya 3 rute publik, tata letak 2 kolom section `#about` (judul kiri sejajar atas dengan blok teks kanan), serta fallback Lorem ipsum saat belum ada publikasi tanpa horizontal overflow.

Ikuti coding-standards.md (functional programming, named arrow function, tanpa `any` manual). Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check`. Simpan screenshot verifikasi di `.tools/state/wave-12/` dan tulis `docs/agents/wave-12-tukang-handoff.md`. Jangan commit, push, atau deploy; serahkan diff untuk audit mandor.
```

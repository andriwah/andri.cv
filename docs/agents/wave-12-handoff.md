# Wave 12 — penghapusan route terpisah `/about` dan penyederhanaan navigasi

Status: handoff mandor untuk coder/tukang, 5 Desember 2026. Branch kerja `codex/portfolio-rewrite`; baseline `af8fa95` (Wave 11 lulus audit).

## Tujuan dan keputusan yang disetujui Andri

1. **Hapus route/halaman terpisah `/about` (`/id/about` dan `/en/about`):** halaman Tentang tidak lagi memiliki route tersendiri; permintaan ke `/id/about`, `/en/about`, maupun `/about` tidak lagi menyajikan halaman About dan tidak muncul di `sitemap.xml`.
2. **Menu navigasi menjadi `Beranda` (`Home`), `Proyek` (`Projects`), `Jurnal` (`Journal`):** hapus item `Tentang` / `About` dari `PublicNavigation` (baik bar desktop maupun kartu menu dropdown layar kecil).
3. **Pertahankan section `02 Tentang Andri` (`#about`) di Beranda (`PublicHome`):** konten Tentang (kontribusi, jabatan, masa kerja) tetap tampil di halaman Home sebagai section 02, tetapi hapus link `<Link to="/about">` (`Tentang ↗`) di dalam section tersebut karena halaman `/about` sudah ditiadakan.
4. **Admin preview & profil CMS tetap utuh:** editor `/admin/profile`, `/admin/profile/preview`, dan seluruh konten profil terbit pada Beranda tidak berubah fungsi.

## Scope perubahan

1. **Routing & lokalisasi URL:**
   - Hapus `src/routes/about.tsx`.
   - Hapus pattern `/about` (`/id/about`, `/en/about`) dari `urlPatterns` pada `vite.config.ts`.
   - Jalankan `bun run build` / build route generator agar `src/routeTree.gen.ts` terbarui tanpa `/about`.
2. **Komponen & styling:**
   - Di `src/modules/profile/components/public-navigation.tsx`: hapus `'about'` dari `PublicPage`, `pagePath`, dan `navItems`.
   - Di `src/modules/profile/components/public-profile.tsx`: hapus `<Link to="/about">` di dalam section 02 `PublicHome` dan hapus komponen `PublicAbout` (jika tidak ada pemanggil lain; periksa juga apakah import `Link` masih dipakai oleh `ProjectSection` — tetap pertahankan untuk `ProjectSection`).
   - Di `src/styles.css`: hapus aturan CSS yatim `.editorial-about-page*` yang tidak lagi digunakan.
   - Di `messages/id.json` dan `messages/en.json`: hapus key pesan yatim yang hanya dipakai halaman `/about` (`about_nav`, `seo_about_title`), sambil **tetap mempertahankan `about_heading`** yang masih dipakai section 02 di Home; jalankan `bun run typecheck` (`i18n:compile`) untuk meregenerasi `src/paraglide/`.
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
     - `tests/api/wave-11.spec.ts`: pastikan pemeriksaan fallback & layout tetap lulus dengan 3 menu navigasi.

## Kriteria audit yang harus terbukti

- `src/routes/about.tsx`, `PublicAbout`, pattern `/about` di `vite.config.ts`, dan entri `/about` di `sitemap.server.ts` sudah dihapus.
- Navigasi publik di desktop dan menu mobile hanya menampilkan `Beranda` (`Home`), `Proyek` (`Projects`), dan `Jurnal` (`Journal`) ditambah CTA `Mari Bicara` (`Let’s Talk`), `ID | EN`, dan `ThemeToggle`.
- Section `02 Tentang Andri` (`#about`) tetap tampil di Beranda dengan konten terbit (atau fallback unpublished), tanpa link menuju `/about`.
- Mengakses `/id/about` dan `/en/about` menghasilkan 404; `sitemap.xml` tidak berisi `/about`.
- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check` semuanya lulus.

## Pemeriksaan dan bukti serah terima

Jalankan seluruh gate wajib: `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check`. Tulis `docs/agents/wave-12-tukang-handoff.md` berisi ringkasan perubahan, daftar file yang dihapus/diubah, hasil gate aktual, dan status Git. Jangan commit, push, atau deploy; serahkan diff untuk audit mandor.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 12 pada branch codex/portfolio-rewrite, baseline af8fa95. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/mandor-workflow.md, docs/agents/coding-standards.md, dan docs/agents/wave-12-handoff.md.

Laksanakan penghapusan route `/about` sesuai kontrak Wave 12:
1. Hapus `src/routes/about.tsx`, pattern `/about` di `vite.config.ts`, entri `/id/about` dan `/en/about` di `src/modules/seo/sitemap.server.ts`, komponen `PublicAbout` di `src/modules/profile/components/public-profile.tsx`, serta CSS `.editorial-about-page*` yang tidak terpakai di `src/styles.css`.
2. Di `PublicHome` (`src/modules/profile/components/public-profile.tsx`), pertahankan section `02 Tentang Andri` (`#about`) beserta datanya, dan hapus hanya `<Link to="/about">` di dalamnya.
3. Di `PublicNavigation` (`src/modules/profile/components/public-navigation.tsx`), hapus `'about'` dari `PublicPage`, `pagePath`, dan `navItems` sehingga navigasi hanya berisi Home/Beranda, Projects/Proyek, dan Journal/Jurnal.
4. Hapus key yatim `about_nav` dan `seo_about_title` dari `messages/id.json` dan `messages/en.json` (pertahankan `about_heading`), lalu jalankan `bun run typecheck` dan `bun run build` agar `src/paraglide/` dan `src/routeTree.gen.ts` terbarui bersih.
5. Perbarui seluruh tes Playwright yang sebelumnya merujuk `/about` atau menu `Tentang`/`About` (`tests/api/profile.spec.ts`, `tests/api/media.spec.ts`, `tests/api/seo.spec.ts`, `tests/api/projects.spec.ts`, `tests/api/project-order-delete.spec.ts`, `tests/api/wave-10.spec.ts`, dan bila perlu `wave-11.spec.ts`), serta verifikasi `/id/about` dan `/en/about` mengembalikan 404, tidak masuk `sitemap.xml`, dan menu nav hanya memuat 3 rute publik tersebut.

Ikuti coding-standards.md (functional programming, named arrow function, tanpa `any` manual). Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check`. Tulis `docs/agents/wave-12-tukang-handoff.md` dengan daftar file, hasil gate aktual, dan status Git. Jangan commit, push, atau deploy; serahkan diff untuk audit mandor.
```

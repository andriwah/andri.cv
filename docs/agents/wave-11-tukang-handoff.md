# Handoff tukang — Wave 11

Tanggal: 5 Desember 2026  
Branch: `codex/portfolio-rewrite`  
Baseline: `411d039`  
Status: diserahkan untuk audit mandor; belum commit, push, atau deploy.

## Ringkasan

Wave 11 mengimplementasikan tata letak header 3 zona untuk desktop (`> 900px`) dan layar kecil (`<= 900px`), fallback visual editorial saat profil atau media belum diterbitkan (`ANDRI`, `Lorem ipsum...`, 2 slot `No image`, badge `🇮🇩 Software Engineer · Indonesia`, dan pill `Let’s Talk` non-aktif), serta kartu menu dropdown mengambang pada layar kecil sesuai [wave-11-handoff.md](./wave-11-handoff.md).

## Perubahan utama

- **`src/modules/profile/components/public-identity-map.tsx`:** komponen bersama `PublicIdentityBadge` dan `PublicIdentityMap` dengan gaya pill raised (`bg-editorial-paper-raised`, `shadow-sm`) yang memakai data publikasi CMS jika tersedia atau fallback dummy `🇮🇩 Software Engineer · Indonesia`.
- **`src/modules/profile/components/public-navigation.tsx`:**
  - Header desktop 3 zona: logo di kiri (fallback `ANDRI`), navigasi di tengah (`Home`/`Projects`/`About`/`Journal`), serta grup aksi di kanan (`ID`/`EN`, `ThemeToggle`, dan `Let’s Talk`).
  - `LetsTalkPill`: `mailto:<email>` jika email profil terbit tersedia; jika belum terbit atau kosong, tombol pill non-aktif (`disabled`, `aria-disabled="true"`) tanpa `href="mailto:"` atau `href="#contact"`.
  - Header layar kecil (`<= 900px`) 3 zona: logo di kiri, `PublicIdentityMap` compact di tengah, serta `Let’s Talk` + tombol `Menu`/`Close` (`>= 44×44px`) di kanan; aman hingga `320px` tanpa horizontal overflow.
  - Kartu menu dropdown mengambang (`bg-editorial-paper-raised`, `rounded-2xl`, `shadow-xl`) dengan link vertikal ber-dot aktif dan baris utilitas `ID`/`EN` + `ThemeToggle` di bawah garis pemisah.
- **`src/modules/profile/components/public-profile.tsx`:**
  - Fallback `#home-title` ke `ANDRI` dan deskripsi hero ke `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.` saat profil belum terbit.
  - Menyembunyikan duplikat peta+badge hero pada `<= 900px` (`max-[900px]:hidden`).
  - `.editorial-home-images` selalu merender 2 slot (2 kolom desktop, 1 kolom ponsel) dengan placeholder berborder `No image` jika media belum ada atau gagal dimuat.
- **Tes (`tests/api/wave-11.spec.ts`, `tests/api/wave-10.spec.ts`, `tests/api/project-order-delete.spec.ts`, `tests/api/media.spec.ts`):** penyesuaian selector header/hero serta pengujian Playwright Wave 11 untuk kondisi profil kosong pada `1440×1000`, `768×1024`, `390×844` (menu tertutup & terbuka), dan `320×844` (mode gelap).

## Bukti pengujian

| Pemeriksaan                 | Hasil aktual                                                               |
| --------------------------- | -------------------------------------------------------------------------- |
| `bun run check`             | Lulus — semua berkas sesuai Prettier.                                      |
| `bun run typecheck`         | Lulus — Paraglide terkompilasi dan `tsc --noEmit` keluar 0.                |
| `bun run lint`              | Lulus — ESLint tanpa error/warning.                                        |
| `bun run build`             | Lulus — Vite membangun client dan server.                                  |
| `bun run db:migrate:test`   | Lulus — migrasi diterapkan pada `andri_test`.                              |
| `bun run test:api`          | Lulus — **31/31 tes** (termasuk `tests/api/wave-11.spec.ts`).              |
| `bun run db:verify:restore` | Lulus — restore DB & media sintetis terverifikasi sebelum/sesudah restart. |
| `git diff --check`          | Lulus — tidak ada whitespace error.                                        |

## Screenshot lokal (`.tools/state/wave-11/`)

- `.tools/state/wave-11/empty-desktop-1440-light.png`
- `.tools/state/wave-11/empty-tablet-768-light.png`
- `.tools/state/wave-11/empty-mobile-390-light.png`
- `.tools/state/wave-11/empty-mobile-390-menu-open.png`
- `.tools/state/wave-11/empty-mobile-320-dark.png`

## Status Git

- Branch: `codex/portfolio-rewrite`
- Belum commit, push, atau deploy; siap untuk audit mandor.

## Revisi audit Wave 11 (5 Desember 2026)

1. **Grid 4:8 section 2 gambar (`public-profile.tsx`):** `.editorial-home-images` diubah ke grid 12 kolom (`col-span-4` + `col-span-8`), tinggi seragam `h-[clamp(18rem,32vw,34rem)]`, jarak rapat (`gap-0`), dan tepi tajam (`rounded-none`); menumpuk 1 kolom (`aspect-[4/3]`) pada `<= 760px`.
2. **Hero padat (`public-profile.tsx`):** padding `.editorial-hero` diperkecil, `min-h` besar dihapus, dan margin atas `.editorial-home-images` dirapatkan.
3. **Hapus tombol `View projects` di Hero (`public-profile.tsx`, `src/styles.css`):** link `.editorial-arrow-link` di `.editorial-hero-bottom` dan aturan CSS-nya dihapus; link `Lihat proyek ↗` pada section 01 tetap dipertahankan.
4. **Peta & badge mobile di atas judul Hero (`public-navigation.tsx`, `public-profile.tsx`):** `PublicIdentityMap` dihapus dari `PublicNavigation` dan ditampilkan di `PublicHome` pada seluruh ukuran layar (di sebelah kanan judul pada desktop, di atas `#home-title` pada `<= 900px`).
5. **Badge center di atas peta (`public-profile.tsx`, `src/styles.css`):** `justify-items-center` dan `justify-self: center` diterapkan agar badge selalu rata tengah di atas SVG peta.
6. **Urutan kanan header desktop (`public-navigation.tsx`):** urutan kanan desktop kini `Mari Bicara`/`Let’s Talk` → `ID | EN` → `ThemeToggle`.
7. **Terjemahan `Mari Bicara` (`messages/id.json`):** `contact_nav` diubah menjadi `"Mari Bicara"` pada Bahasa Indonesia dan tetap `"Let’s Talk"` pada Bahasa Inggris.
8. **Isolasi & cakupan tes (`tests/api/wave-11.spec.ts`):** mutasi profil dibungkus `withPreservedProfileState`, serta memverifikasi rasio 4:8, tinggi seragam, urutan header kanan, `Mari Bicara` vs `Let’s Talk`, tidak adanya link `#work` di hero, peta+badge di atas `#home-title` pada mobile, dan posisi badge center terhadap peta.

## Revisi visual lanjutan Wave 11 (5 Desember 2026)

1. **Tipografi judul & deskripsi Hero (`src/styles.css`):** margin bawah `.editorial-hero h1` dirapatkan (`0 0 0.85rem` desktop, `0 0 0.7rem` mobile) dan `.editorial-intro` diubah ke gaya subheadline hero besar, tebal, rapat, dan kontras penuh (`clamp(1.25rem, 2.3vw, 2.25rem)`, `font-weight: 650`, `letter-spacing: -0.04em`, `line-height: 1.18`, `color: var(--editorial-ink)`, `max-width: 34ch`).
2. **Peta Indonesia center & responsif (`src/styles.css`, `tests/api/wave-11.spec.ts`):** `justify-self: start` dan batas `9rem` pada `@media (max-width: 760px)` `.editorial-map` dihapus dan diganti `width: min(72vw, 18rem); max-width: 18rem; justify-self: center; margin-inline: auto;`. Diverifikasi di `wave-11.spec.ts` bahwa pusat horizontal `.editorial-identity-badge` sejajar dengan `.editorial-map` (`<= 4 px`) pada 1440 px dan 390 px.
3. **Desain CTA `Mari Bicara` / `Let’s Talk` (`public-navigation.tsx`, `tests/api/wave-11.spec.ts`):** diubah dari pill solid + titik `•` menjadi tautan/tombol teks editorial bersih bergaris bawah tipis (`min-h-11`), dengan panah `→` saat hover/fokus (`<span aria-hidden="true">`), dan tombol `disabled` / `aria-disabled="true"` bergaya teks + underline redup saat email kosong.
4. **Hapus garis divider header (`public-navigation.tsx`):** `border-b border-editorial-rule` pada `<header>` dan `border-l border-editorial-rule` pada `.language-switch` desktop dihapus; `border-t` di dalam menu dropdown mobile tetap dipertahankan.

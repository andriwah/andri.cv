# Audit Wave 10 — identitas CMS dan beranda editorial

Tanggal audit awal: 5 Desember 2026  
Tanggal audit ulang 1: 5 Desember 2026  
Tanggal audit ulang 2 (akhir): 5 Desember 2026  
Branch: `codex/portfolio-rewrite`  
Baseline commit: `2c4b323` (`docs: hand off wave 10 visual redesign`)  
Status audit: **LULUS**

## Ringkasan dua sumbu (audit akhir)

- **Spec (kontrak [Wave 10](./wave-10-handoff.md), [brief desain](./portfolio-design-brief.md), [wireframe](./portfolio-visual-wireframe-2026-12-05.md)):** seluruh kriteria Wave 10 dan koreksi brief 5 Desember (mode logo Teks/Gambar + varian gelap + fallback teks tanpa jabatan, judul display Home pendek ID/EN, badge identitas CMS di atas SVG peta Indonesia statis tanpa eyebrow kota hero, dua gambar Home editorial + alt ID/EN, navigasi responsif dengan burger menu aksesibel, CTA `Let’s Talk` berbasis email terbit, tema system default + persistensi publik & admin, serta indeks Jurnal kosong ID/EN `noindex` di luar sitemap) terpenuhi dan terverifikasi. Seluruh 5 temuan dari audit awal dan audit ulang 1 sudah **DITUTUP**.
- **Standards ([coding-standards.md](./coding-standards.md)):** kode Wave 10 bebas `any` manual, memakai named arrow function, memisahkan modul sesuai tanggung jawab, serta menjaga `try/catch` dan transaksi pada boundary database, upload, dan storage. Gate `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, `bun run db:migrate:test`, `bun run test:api` (30/30), dan `bun run db:verify:restore` seluruhnya lulus setelah revisi terakhir.

## Histori temuan

### 1. Fallback teks logo pada tema gelap terpotong gaya subtitle lama — **DITUTUP**

- **Perbaikan yang diverifikasi:** aturan sisa `.editorial-wordmark span` dihapus dari [src/styles.css](../../src/styles.css), [.tools/state/wave-10/home-id-390-dark.png](../../.tools/state/wave-10/home-id-390-dark.png) menampilkan `"Synthetic CMS brand"` dengan bobot dan kontras wordmark penuh, dan [tests/api/wave-10.spec.ts](../../tests/api/wave-10.spec.ts#L560-L570) memverifikasi `fontSize >= 16` dan `fontWeight >= 700`.

### 2. Duplikasi HTML `id` dan kontras pesan error pada `MediaPicker` — **DITUTUP**

- **Perbaikan yang diverifikasi:** [src/modules/media/components/media-picker.tsx](../../src/modules/media/components/media-picker.tsx#L65-L86) menerima prop `id` unik (dengan fallback `useId()`), [src/modules/profile/components/profile-home-fields.tsx](../../src/modules/profile/components/profile-home-fields.tsx#L180-L222) memasang 4 `id` unik, warna error memakai `text-editorial-error-strong`, dan [tests/api/wave-10.spec.ts](../../tests/api/wave-10.spec.ts#L591-L607) memverifikasi nol duplikasi `id` dan asosiasi `<label for="...">`.

### 3. Error server `homeImageTwoMediaId` tidak tampil di form admin — **DITUTUP**

- **Perbaikan yang diverifikasi:** [MediaPicker](../../src/modules/media/components/media-picker.tsx#L230-L238) merender `errors` dengan `aria-invalid`/`aria-describedby`, [ProfileHomeFields](../../src/modules/profile/components/profile-home-fields.tsx#L180-L222) meneruskan `getServerFieldErrors(serverErrors, ...)`, dan [tests/api/wave-10.spec.ts](../../tests/api/wave-10.spec.ts#L609-L616) membuktikan pesan `"Pilih gambar kedua yang berbeda."` muncul saat publish dengan gambar duplikat.

### 4. Judul display hero terpotong di tengah kata pada desktop — **DITUTUP**

- **Perbaikan yang diverifikasi:** pada [src/styles.css](../../src/styles.css#L374-L383), `.editorial-hero h1` kini memakai `max-width: 15ch`, `font-size: clamp(3.2rem, 9.5vw, 7.5rem)`, dan `overflow-wrap: break-word`. Inspeksi visual [.tools/state/wave-10/home-id-desktop-light.png](../../.tools/state/wave-10/home-id-desktop-light.png) dan [.tools/state/wave-10/home-id-390-light.png](../../.tools/state/wave-10/home-id-390-light.png) menunjukkan judul `"JUDUL / EDITORIAL UJI"` (desktop) dan `"JUDUL / EDITORIAL / UJI"` (ponsel) utuh tanpa pemecahan kata, dan [tests/api/wave-10.spec.ts](../../tests/api/wave-10.spec.ts#L498-L535) memverifikasi `Range.getClientRects().length === 1` pada 1440 px dan 390 px serta tanpa horizontal overflow hingga 320 px.

### 5. Gate `bun run check` gagal pada `docs/agents/wave-10-tukang-handoff.md` — **DITUTUP**

- **Perbaikan yang diverifikasi:** seluruh berkas termasuk [docs/agents/wave-10-tukang-handoff.md](./wave-10-tukang-handoff.md) diformat Prettier dan `bun run check` lulus 100%.

## Saran perbaikan tersisa (Non-blocker untuk tindak lanjut)

1. **Kelengkapan kode bendera ISO:** `countryFlagCodes` di [src/modules/profile/schemas.ts](../../src/modules/profile/schemas.ts#L25-L40) saat ini mencakup 14 kode (`ID, AU, BR, CA, DE, FR, GB, IN, JP, KR, MY, NL, SG, US`); dapat diperluas ke ISO 3166-1 alpha-2 penuh bila diperlukan.
2. **Duplikasi mapping referensi media profil:** penyalinan 5 properti `ProfileMediaReferences` di beberapa route/komponen dapat disatukan menjadi helper `pickProfileMediaReferences` di [src/modules/profile/schemas.ts](../../src/modules/profile/schemas.ts).
3. **Pecah validasi media Home pada `getProfilePublishErrors`:** bagian pengecekan media Home di [src/modules/profile/schemas.ts](../../src/modules/profile/schemas.ts#L170-L274) dapat dipisah menjadi helper kecil bila file disentuh lagi.

_(Saran `locale` pada `ThemeToggle` di [public-navigation.tsx](../../src/modules/profile/components/public-navigation.tsx#L190) dan `head` di [journal.index.tsx](../../src/routes/journal.index.tsx#L77) sudah diterapkan oleh tukang.)_

## Hasil gate yang dijalankan mandor (final)

| Pemeriksaan                 | Hasil aktual (5 Desember 2026)                                                                            |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `bun run check`             | **LULUS** — semua file cocok dengan Prettier.                                                             |
| `bun run typecheck`         | **LULUS** — Paraglide terkompilasi dan `tsc --noEmit` keluar dengan kode 0.                               |
| `bun run lint`              | **LULUS** — ESLint selesai tanpa error/warning.                                                           |
| `bun run build`             | **LULUS** — Vite membangun client dan server (`✓ built in 426ms`).                                        |
| `git diff --check`          | **LULUS** — tidak ada whitespace error.                                                                   |
| `bun run db:migrate:test`   | **LULUS** — migrasi diterapkan pada `andri_test`.                                                         |
| `bun run test:api`          | **LULUS (30/30)** — seluruh 30 tes Playwright lulus (1.3m), termasuk 3 tes Wave 10.                       |
| `bun run db:verify:restore` | **LULUS** — backup/restore DB & media sintetis terverifikasi sebelum dan sesudah restart, scratch bersih. |
| Inspeksi visual screenshot  | **LULUS** — desktop (`1440×1000`), mobile (`390×844`), dan dark mode terverifikasi rapi dan terbaca.      |

## Batas verifikasi dan keputusan audit

- Pemeriksaan database, Playwright, dan restore dijalankan terhadap PostgreSQL Docker lokal (`andri_test` / scratch DB sementara); database development tidak dimutasi.
- Keputusan: **LULUS**. Mandor melanjutkan commit lokal scoped untuk perubahan brief 5 Desember dan implementasi Wave 10 sesuai kesepakatan di [pola kerja mandor](./mandor-workflow.md) tanpa push atau deployment.

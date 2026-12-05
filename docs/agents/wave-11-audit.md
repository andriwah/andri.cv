# Audit Wave 11 — layout hero 4:8, peta center responsif, header tanpa divider, dan tombol Mari Bicara / Let’s Talk

Tanggal audit awal: 5 Desember 2026  
Tanggal audit ulang 1: 5 Desember 2026  
Tanggal audit ulang 2 (akhir): 5 Desember 2026  
Branch: `codex/portfolio-rewrite`  
Baseline: `411d039` (`57b5af5` handoff Wave 11)  
Status audit: **LULUS**

## Ringkasan dua sumbu (audit akhir)

- **Spec (kontrak [Wave 11](./wave-11-handoff.md) + seluruh koreksi visual langsung Andri 5 Desember 2026):**
  - Header desktop 3 zona bersih tanpa garis divider (`border-b` header dan `border-l` grup kanan dihapus), logo kiri (`ANDRI` fallback bila belum ada publikasi), menu nav tengah, dan grup kanan berurutan **`Mari Bicara` / `Let’s Talk` → `ID | EN` → `ThemeToggle`**.
  - CTA `Mari Bicara` (`messages/id.json`) / `Let’s Talk` (`messages/en.json`) bergaya teks editorial bergaris bawah tipis seperti referensi Gambar 4 dengan hover/fokus `→` (`aria-hidden="true"`), serta state `disabled` / `aria-disabled="true"` bergaya teks redup bila email terbit belum tersedia.
  - Header mobile (`<= 900px`) bersih 2 sisi (`Logo` kiri | CTA + tombol `Menu`/`Close` kanan) dengan kartu menu dropdown mengambang sudut membulat berisi link vertikal + baris utilitas `ID/EN` dan `ThemeToggle`.
  - Tipografi hero rapat (`#home-title` margin bawah `0.85rem`/`0.7rem`, `.editorial-intro` bergaya subheadline tebal/kontras penuh), tanpa tombol `View projects ↘` di hero, blok badge + peta rata tengah (`justify-items-center`, `justify-self: center`) dan responsif di desktop maupun di atas `#home-title` pada mobile (`<= 900px`), serta grid gambar editorial **4:8** (`col-span-4` + `col-span-8`, tinggi seragam, tepi tajam, menumpuk 1 kolom di ponsel) dengan placeholder berborder `No image` saat media belum ada.
- **Standards ([coding-standards.md](./coding-standards.md)):** kode bebas `any` manual, memakai named arrow function, memisahkan komponen `PublicIdentityMap` dengan bersih, dan `tests/api/wave-11.spec.ts` memakai `withPreservedProfileState` agar state DB test tetap terisolasi.

## Histori temuan

1. **Grid 4:8, hero ringkas, hapus `#work` hero, pindah peta mobile ke atas hero, badge center, urutan kanan header, terjemahan `Mari Bicara`, dan `withPreservedProfileState` (putaran 1):** **DITUTUP** dan diverifikasi pada [public-profile.tsx](../../src/modules/profile/components/public-profile.tsx), [public-navigation.tsx](../../src/modules/profile/components/public-navigation.tsx), [messages/id.json](../../messages/id.json), dan [wave-11.spec.ts](../../tests/api/wave-11.spec.ts).
2. **Tipografi judul & deskripsi Hero (putaran 2):** **DITUTUP** — `.editorial-hero h1` margin bawah dirapatkan dan `.editorial-intro` menggunakan gaya subheadline tebal/kontras penuh ([src/styles.css](../../src/styles.css#L375-L399)); terverifikasi visual pada [.tools/state/wave-11/empty-desktop-1440-light.png](../../.tools/state/wave-11/empty-desktop-1440-light.png).
3. **Peta Indonesia center bersama badge & responsif di mobile (putaran 2):** **DITUTUP** — aturan `@media (max-width: 760px) .editorial-map` di [src/styles.css](../../src/styles.css#L628-L633) kini `justify-self: center; margin-inline: auto; width: min(72vw, 18rem); max-width: 18rem;`, dan [wave-11.spec.ts](../../tests/api/wave-11.spec.ts#L61-L128) memverifikasi pusat horizontal badge dan peta sejajar (`<= 4 px`) pada 1440 px dan 390 px.
4. **Desain CTA `Mari Bicara` / `Let’s Talk` gaya Gambar 4 + hover `→` (putaran 2):** **DITUTUP** — `LetsTalkPill` di [public-navigation.tsx](../../src/modules/profile/components/public-navigation.tsx#L85-L112) bergaya teks garis bawah tipis dengan panah `→` saat hover/fokus (`aria-hidden="true"`), tanpa pill solid/titik.
5. **Garis divider header (putaran 2):** **DITUTUP** — `border-b` pada `<header>` dan `border-l` pada `.language-switch` desktop dihapus dari [public-navigation.tsx](../../src/modules/profile/components/public-navigation.tsx#L152-L216).

## Hasil gate yang dijalankan mandor (final)

| Pemeriksaan                 | Hasil aktual (5 Desember 2026)                                                                            |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `bun run check`             | **LULUS** — semua file cocok dengan Prettier.                                                             |
| `bun run typecheck`         | **LULUS** — Paraglide terkompilasi dan `tsc --noEmit` keluar dengan kode 0.                               |
| `bun run lint`              | **LULUS** — ESLint selesai tanpa error/warning.                                                           |
| `bun run build`             | **LULUS** — Vite membangun client dan server (`✓ built in 511ms`).                                        |
| `git diff --check`          | **LULUS** — tidak ada whitespace error.                                                                   |
| `bun run db:migrate:test`   | **LULUS** — migrasi diterapkan pada `andri_test`.                                                         |
| `bun run test:api`          | **LULUS (31/31)** — seluruh 31 tes Playwright lulus (1.3m), termasuk `tests/api/wave-11.spec.ts`.         |
| `bun run db:verify:restore` | **LULUS** — backup/restore DB & media sintetis terverifikasi sebelum dan sesudah restart, scratch bersih. |
| Inspeksi visual screenshot  | **LULUS** — `1440×1000`, `768×1024`, `390×844` (tertutup & terbuka), dan `320×844` (gelap) rapi & aman.   |

## Batas verifikasi dan keputusan audit

- Seluruh pengujian database, Playwright, dan restore dijalankan terhadap PostgreSQL Docker lokal (`andri_test` / scratch DB sementara); database development tidak dimutasi.
- Keputusan: **LULUS**. Mandor melanjutkan commit lokal scoped untuk Wave 11 sesuai [pola kerja mandor](./mandor-workflow.md) tanpa push atau deployment.

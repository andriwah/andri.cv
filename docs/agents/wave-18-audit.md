# Audit Wave 18 — Pisahkan komponen anak dari `public-profile.tsx`

Tanggal: 7 Desember 2026. Baseline `da8cbe1`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti pemindahan

- `public-profile.tsx` turun dari 556 menjadi **228 baris** dan hanya mendefinisikan `PublicHome`. Empat komponen anak kini berada di file masing-masing:
  - `public-tech-stack-section.tsx` — `TechStackSection` + tipe privat `TechStackRow`.
  - `public-profile-contact.tsx` — `ProfileContact`.
  - `home-project-card.tsx` — `HomeProjectCardView` (modul `projects`).
  - `home-projects-section.tsx` — `ProjectSection` (modul `projects`).
- Setiap file baru mendefinisikan tepat satu komponen yang diekspor. Tipe `TechStackRow` tetap privat. Komponen proyek berada di modul `projects` sesuai [arsitektur](./portfolio-architecture.md).
- Pemindahan verbatim terverifikasi: props, markup, className, urutan JSX, `data-testid`, dan teks tidak berubah. Delapan pasangan screenshot sebelum/sesudah (`1440`/`390`, ID/EN, light/dark) **identik byte-per-byte** menurut `cmp`; handoff juga mencatat 8/8 identik piksel dengan `sharp`.
- Penyimpangan kecil yang wajar: `public-profile.tsx` mengimpor tiga komponen anak, bukan empat, karena `HomeProjectCardView` hanya dipakai `ProjectSection`; mengimpornya di induk akan menjadi impor tak terpakai.
- Tidak ada perubahan pada `tests/`, `messages/`, schema/CMS/API, `src/styles.css`, Section lain, atau enam file `.svg` untracked. `PublicIdentityMap` dan `PublicNavigation` tetap di lokasi semula.

## Standards dan gate

- Pemindahan memakai named arrow function, tipe konkret, tanpa `any` manual, tanpa logika atau side effect baru. Impor lintas modul hanya tipe (`ProfileLocale`, `HomeProjectCard`), sehingga tidak membentuk siklus runtime. `lint` dan `typecheck` lulus.
- Mandor menjalankan ulang seluruh gate:

| Perintah                                 | Hasil aktual                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                           | Lulus, exit 0                                                                   |
| `bun run typecheck`                      | Lulus, exit 0                                                                   |
| `bun run build`                          | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)         | **Lulus 35/35**, exit 0 (2,1 menit)                                             |
| `bunx prettier --check` file yang diubah | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`         | Lulus, exit 0                                                                   |
| Perbandingan screenshot sebelum/sesudah  | **8/8 identik** (`cmp`)                                                         |
| `bun run check`                          | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 18 lulus. |

`bun run check` tidak mencerminkan masalah wave: `.claude/settings.local.json` berasal dari hook tooling lokal, untracked, dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan

Wave 18 **LULUS**. Tidak ada temuan aktif. Mandor dapat men-stage `public-profile.tsx`, empat file komponen baru, handoff, dan audit Wave 18 lalu membuat commit lokal; enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

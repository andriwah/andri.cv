# Audit HOME-PROJECTS-1

Status: **APPROVED**. Audit Mandor, 13 Desember 2026.

## Bukti

- Mandor menjalankan `bun run check`, `bun run lint`, `bun run typecheck`: PASS.
- Mandor menjalankan `bun run test:api tests/api/project-order-delete.spec.ts tests/api/projects.spec.ts tests/api/profile.spec.ts`: **20/20 PASS** (1,8 m).
- `git diff --check`: bersih.
- Screenshot `home-projects-empty-id-light-1440.png` dan `home-projects-empty-en-dark-390.png` diperiksa: judul Proyek memakai tipografi section lain, empty state terlihat, kartu 0, CTA tetap, tanpa overflow.
- Diff diperiksa: `#work-title` memakai kelas yang sama dengan `#stack-title`/`#experience-title`; empty state memakai copy Projects; `cards === null`, 1–3 proyek, dan 4–5 proyek tetap berperilaku seperti sebelumnya.

## Catatan non-blocker

- Assertion layout container judul (alignment kanan/spacing) untuk skenario kosong dihapus bersama elemen grid yang tidak lagi dirender; alignment diverifikasi lewat screenshot 1440/390 dan test tipografi di lima lebar.
- Token `text-type-home-project-display*` kini tidak terpakai; kandidat pembersihan terpisah.

## Batas verifikasi

Full suite, build, dan Lighthouse tidak dijalankan pada task ini. Screenshot memakai fixture sintetis, bukan konten final.

## HOME-PROJECTS-2

Status: **APPROVED**.

Bukti: `check`, `lint`, `typecheck` PASS (Mandor); `bun run test:api tests/api/project-order-delete.spec.ts` 7/7 PASS (51,3 s); `git diff --check` bersih; screenshot 1440 light dan 390 dark diperiksa — heading dan deskripsi centered, tanpa overflow. Diff hanya menambah `text-center` pada blok empty dan `mx-auto` pada paragraf; copy, border/padding, CTA, dan state lain tidak berubah.

Batas: centering diverifikasi lewat screenshot dan review CSS, bukan assertion computed style; full suite/build/Lighthouse tidak dijalankan.

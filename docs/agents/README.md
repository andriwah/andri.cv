# Indeks dokumen agen dan keputusan proyek

Status: 8 Desember 2026. Acuan keadaan kode saat ini ada di [inventaris project](./project-inventory.md); snapshot keputusan di [rencana induk](./portfolio-master-plan.md). Audit/handoff wave lama adalah **bukti historis**; baca status terbaru sebelum menganggap instruksinya masih aktif.

## Mulai dari proyek dan cara kerja

1. [Inventaris project](./project-inventory.md) — halaman, fitur, CMS, data, fallback, dan gate; detail per field di [referensi halaman dan CMS](./pages-cms-reference.md).
2. [Rencana induk](./portfolio-master-plan.md) — stack, status implementasi, keputusan, dan hal terbuka.
3. [Brief konten](./portfolio-content-brief.md) dan [kesiapan konten](./portfolio-content-readiness.md) — fakta pribadi serta hal yang belum boleh dipublikasikan.
4. [Brief desain](./portfolio-design-brief.md) dan [wireframe](./portfolio-visual-wireframe-2026-12-05.md) — arah visual; motion masih menunggu brief/wave.
5. [Arsitektur](./portfolio-architecture.md) dan [standar kode](./coding-standards.md) — penempatan modul dan aturan perubahan source.
6. [Pola kerja mandor](./mandor-workflow.md), [template handoff tukang](./coder-tukang-handoff-template.md), skill [coder-tukang](../../.agents/skills/coder-tukang/SKILL.md).
7. [Audit pre-motion](./pre-motion-audit-2026-12-08.md) — temuan sebelum animasi dan [Wave 27](./wave-27-handoff.md).

Untuk pembaca baru: [README utama](../../README.md), [glosarium](../guides/glossary.md), dan [peta kode](../../CONTEXT-MAP.md).

## Status saat ini

- Wave 1–27 selesai dan lulus audit lokal. Commit sumber terbaru setelah Wave 27 dapat dilihat di `git log`.
- Motion **belum diimplementasikan**. Skill GSAP resmi sudah dipasang di `.agents/skills/gsap-*`; dependency GSAP belum ditambahkan.
- Tidak ada push, PR, deployment, atau provisioning VPS.
- Wave 27 **LULUS**: Prettier/ESLint bersih, Zod `z.email()`, split komponen, hapus `featured` + migrasi `0015`, dependency patch/minor.
- Copy audit publik tercatat di [portfolio-copy-audit.md](./portfolio-copy-audit.md); tabel “Diterapkan di Wave 26” sudah diterapkan.

## Keputusan yang masih menunggu Andri

- Redaksi final copy profil/hero ID/EN, bahasa utama/fallback, serta persetujuan tampil.
- Proyek yang boleh dipublikasikan, kontribusi Andri, stack/tautan/aset yang dapat diverifikasi, hasil terukur, izin klien, dan batas privasi.
- Foto profil, screenshot proyek, CV PDF final, tautan kontak aktif, nomor/WhatsApp, domain produksi.
- Brief motion: jenis gerak, intensitas, halaman terdampak, aksesibilitas/reduced-motion, performa, dan apakah GSAP dipilih sebagai dependency.
- Major dependency trial (ESLint 10, TypeScript 7, dll.), patch/minor baru (`lucide` 1.89, `vite` 8.4.2, `@inquirer` 8.8.2), dan strategi deployment/VPS.
- Jurnal: model konten (draft/preview/publish), editor, route detail, dan gambarnya belum diputuskan; saat ini hanya empty state.

## Operasi lokal

- [Setup dari nol](../guides/local-a-to-z.md): `.env.local` → dependency → PostgreSQL dev/test → migrasi → owner → server/health.
- [Backup/restore scratch](../runbooks/local-portfolio-backup-restore.md): database + upload, verifier sintetis.
- [Bruno](../guides/bruno-local.md): sesi owner sadar, GET read-only, logout.
- [Tooling agent](./tooling-activation-handoff.md) dan [tooling.md](./tooling.md) lokal; RTK/TokenEconomizer/GSAP/copywriting.

## Wave dan audit

| Wave | Scope utama                                              | Handoff                                | Audit                                                                                      |
| ---- | -------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1    | Scaffold TanStack Start + Bun                            | —                                      | [Audit](wave-1-audit.md)                                                                   |
| 2    | PostgreSQL test, Drizzle, migrasi                        | [Handoff](wave-2-handoff.md)           | [Audit](wave-2-audit.md)                                                                   |
| 3    | Better Auth, owner-only admin                            | [Handoff](wave-3-handoff.md)           | [Audit](wave-3-audit.md)                                                                   |
| 4    | Draft proyek, preview, publish                           | [Handoff](wave-4-handoff.md)           | [Audit](wave-4-audit.md)                                                                   |
| 5    | Profil dua bahasa, beranda editorial                     | [Handoff](wave-5-handoff.md)           | [Audit](wave-5-audit.md)                                                                   |
| 6    | Media filesystem dan CV                                  | [Handoff](wave-6-handoff.md)           | [Audit](wave-6-audit.md)                                                                   |
| 7    | SEO, sitemap, riwayat slug                               | [Handoff](wave-7-handoff.md)           | [Audit](wave-7-audit.md)                                                                   |
| 8    | Urutan/hapus proyek, restore lokal                       | [Handoff](wave-8-handoff.md)           | [Audit](wave-8-audit.md)                                                                   |
| 9    | Regresi akhir build lokal                                | [Handoff](wave-9-handoff.md)           | [Audit](wave-9-audit.md)                                                                   |
| 10   | Identitas CMS, tema, beranda & Jurnal kosong             | [Handoff](wave-10-handoff.md)          | [Audit](wave-10-audit.md)                                                                  |
| 11   | Hero 4:8, CTA hover, fallback visual                     | [Handoff](wave-11-handoff.md)          | [Audit](wave-11-audit.md)                                                                  |
| 12   | Home About, hapus `/about`, grid Home                    | [Handoff](wave-12-handoff.md)          | [Audit](wave-12-audit.md)                                                                  |
| 13   | Ukuran peta Home, hidrasi menu burger                    | [Handoff](wave-13-handoff.md)          | [Audit](wave-13-audit.md)                                                                  |
| 14   | Section Projects Home                                    | [Handoff](wave-14-handoff.md)          | [Audit](wave-14-audit.md)                                                                  |
| 15   | Migrasi styling komponen ke Tailwind                     | [Handoff](wave-15-tailwind-handoff.md) | [Audit](wave-15-audit.md)                                                                  |
| 16   | Section 03 Tech Stack, tes deterministik                 | [Handoff](wave-16-handoff.md)          | [Audit](wave-16-audit.md) · [Re-audit](wave-16-reaudit.md)                                 |
| 17   | Kicker `03` + judul satu tipografi                       | [Handoff](wave-17-handoff.md)          | [Audit](wave-17-audit.md)                                                                  |
| 18   | Split komponen `public-profile`                          | [Handoff](wave-18-handoff.md)          | [Audit](wave-18-audit.md)                                                                  |
| 19   | Section 04 Experience                                    | [Handoff](wave-19-handoff.md)          | [Audit](wave-19-audit.md)                                                                  |
| 20   | Contact CTA terpusat                                     | [Handoff](wave-20-handoff.md)          | [Audit](wave-20-audit.md)                                                                  |
| 21   | Footer signature tahun/nama/logo                         | [Handoff](wave-21-handoff.md)          | [Audit](wave-21-audit.md)                                                                  |
| 22   | CMS hero/logo/peta/About + cleanup pendidikan            | [Handoff](wave-22-handoff.md)          | [Audit](wave-22-audit.md)                                                                  |
| 23   | Projects CMS: link/toggle, urutan, 4 kartu               | [Handoff](wave-23-handoff.md)          | [Audit](wave-23-audit.md)                                                                  |
| 24   | Tech Stack + Experience CMS                              | [Handoff](wave-24-handoff.md)          | [Audit](wave-24-audit.md)                                                                  |
| 25   | Contact buttons CMS                                      | [Handoff](wave-25-handoff.md)          | [Audit](wave-25-audit.md)                                                                  |
| 26   | Projects/Jurnal/404, copy audit, cleanup                 | [Handoff](wave-26-handoff.md)          | [Audit](wave-26-audit.md) · [Re-audit](wave-26-reaudit.md) · [Final](wave-26-reaudit-2.md) |
| 27   | Pre-motion hygiene: lint/deprecation/split/featured/deps | [Handoff](wave-27-handoff.md)          | [Audit](wave-27-audit.md)                                                                  |

Dokumen pendukung penting:

- [Rencana integrasi CMS](./portfolio-cms-integration-plan.md)
- [Audit copy publik](./portfolio-copy-audit.md)
- [Audit pre-motion](./pre-motion-audit-2026-12-08.md)
- [Inventaris project](./project-inventory.md) dan [referensi halaman/CMS](./pages-cms-reference.md)
- Audit dokumentasi pemula: [awal](beginner-documentation-audit.md), [re-audit](beginner-documentation-reaudit.md), [final](beginner-documentation-final-audit.md)

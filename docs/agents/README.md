# Indeks dokumen agen dan keputusan proyek

Halaman ini menunjukkan mana acuan yang dipakai saat ini, apa yang masih menunggu Andri, dan mana arsip pengerjaan. **Audit/handoff wave lama tetap bukti historis**; baca status dan perubahan terbaru sebelum menganggap instruksi lamanya masih aktif.

## Mulai dari proyek dan cara kerja

1. [Rencana induk](portfolio-master-plan.md) memberi snapshot stack dan status implementasi.
2. [Brief konten](portfolio-content-brief.md) dan [kesiapan konten](portfolio-content-readiness.md) adalah sumber kebenaran untuk fakta pribadi serta hal yang belum boleh dipublikasikan.
3. [Brief desain](portfolio-design-brief.md) dan [tindak lanjut gaya Wave 5](wave-5-style-followup.md) menjelaskan arah visual; motion masih tahap keputusan.
4. [Arsitektur](portfolio-architecture.md) dan [standar kode](coding-standards.md) membimbing perubahan source.
5. [Pola kerja mandor](mandor-workflow.md), [template handoff tukang](coder-tukang-handoff-template.md), dan skill lokal `../../.agents/skills/coder-tukang/SKILL.md` menjelaskan proses eksekusi/audit.

Untuk pembaca yang baru belajar, mulai dari [README utama](../../README.md), [glosarium](../guides/glossary.md), dan [peta kode](../../CONTEXT-MAP.md).

## Keputusan saat ini yang masih menunggu Andri

Status snapshot: 5 Desember 2026. Ringkasan rinci ada pada [kesiapan konten](portfolio-content-readiness.md); daftar ini tidak menggantikan brief.

- Redaksi final copy profil dan hero dalam ID/EN, pilihan bahasa utama/fallback, serta persetujuan tampil.
- Proyek yang boleh dipublikasikan, kontribusi Andri, stack/tautan/aset yang bisa diverifikasi, hasil terukur, izin klien, dan batas privasi.
- Foto profil, screenshot/proyek, CV PDF final, tautan kontak yang masih aktif, pilihan nomor/WhatsApp, dan domain produksi.
- Detail kontribusi teknis serta tanggal mulai jabatan Enterprise jika riwayat jabatan terpisah akan ditampilkan.
- Brief motion, spesifikasi VPS/backup operasional dan rencana deployment. Wave 9 hanya menyatakan regresi lokal lulus; bukan persetujuan konten final atau deployment.

Stack dan keputusan aplikasi yang **sudah dipakai** tercatat di [rencana induk](portfolio-master-plan.md): TanStack Start/React/TypeScript, Bun, PostgreSQL/Drizzle, Better Auth untuk satu owner, Paraglide ID/EN, draft/snapshot, Docker Compose lokal, dan media filesystem.

## Operasi lokal

- [Setup lokal dari nol](../guides/local-a-to-z.md): `.env.example` → `.env.local` → dependency → PostgreSQL dev/test → migrasi → owner → server/health.
- [Backup/restore scratch](../runbooks/local-portfolio-backup-restore.md): pasangan database dan upload, pemeriksaan arsip ke scratch, serta verifier sintetis.
- [Panduan Bruno](../guides/bruno-local.md): sesi owner lokal yang dilakukan sadar, GET read-only, lalu logout; operasi konten tidak boleh dijadikan smoke dev.
- [Tooling agent](tooling-activation-handoff.md) dan `tooling.md` lokal: tooling Codex/RTK; bukan dependency portfolio.

## Hasil implementasi dan arsip audit

Semua wave di bawah adalah catatan riwayat. Status Wave 9 (**LULUS** untuk regresi lokal) tercatat di [audit Wave 9](wave-9-audit.md), Wave 10 (**LULUS** untuk identitas CMS & beranda editorial) di [audit Wave 10](wave-10-audit.md), dan Wave 11 (**LULUS** untuk layout hero 4:8, header tanpa divider & fallback visual) di [audit Wave 11](wave-11-audit.md). Temuan audit dan prompt lama tetap disimpan di dokumennya.

| Urutan | Scope utama                                    | Handoff                                       | Audit                     |
| ------ | ---------------------------------------------- | --------------------------------------------- | ------------------------- |
| 1      | Scaffold TanStack Start + Bun                  | Handoff awal tidak disimpan pada checkout ini | [Audit](wave-1-audit.md)  |
| 2      | PostgreSQL lokal/test, Drizzle, migrasi        | [Wave 2](wave-2-handoff.md)                   | [Audit](wave-2-audit.md)  |
| 3      | Better Auth, owner-only admin, pemulihan lokal | [Wave 3](wave-3-handoff.md)                   | [Audit](wave-3-audit.md)  |
| 4      | Draft proyek, preview privat, snapshot terbit  | [Wave 4](wave-4-handoff.md)                   | [Audit](wave-4-audit.md)  |
| 5      | Profil dua bahasa dan beranda editorial        | [Wave 5](wave-5-handoff.md)                   | [Audit](wave-5-audit.md)  |
| 6      | Media filesystem dan CV                        | [Wave 6](wave-6-handoff.md)                   | [Audit](wave-6-audit.md)  |
| 7      | SEO, sitemap, riwayat slug                     | [Wave 7](wave-7-handoff.md)                   | [Audit](wave-7-audit.md)  |
| 8      | Urutan/hapus proyek dan pemulihan lokal        | [Wave 8](wave-8-handoff.md)                   | [Audit](wave-8-audit.md)  |
| 9      | Regresi akhir build lokal                      | [Wave 9](wave-9-handoff.md)                   | [Audit](wave-9-audit.md)  |
| 10     | Identitas CMS, tema, beranda & Jurnal kosong   | [Wave 10](wave-10-handoff.md)                 | [Audit](wave-10-audit.md) |
| 11     | Layout hero 4:8, CTA hover, & fallback visual  | [Wave 11](wave-11-handoff.md)                 | [Audit](wave-11-audit.md) |

Perubahan setelah wave juga punya catatan sendiri: [audit gap brief](brief-gap-audit-2026-12-02.md), [audit ulang brief](brief-gap-recheck-audit.md), [audit Bruno lengkap](bruno-complete-api-final-audit.md), [audit env lokal dalam repo](local-env-in-repo-audit.md), serta [audit dokumentasi pemula](beginner-documentation-audit.md). Status audit dokumentasi pemula masih perlu diperbarui oleh mandor setelah memeriksa [handoff tukang](beginner-documentation-tukang-handoff.md).

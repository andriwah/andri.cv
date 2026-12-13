# Indeks dokumen agen

Status: 13 Desember 2026, setelah pembersihan token. Hanya dokumen di bawah ini yang aktif dibaca agent. Semua wave/audit/handoff lama dipindahkan ke [`docs/archive/agents-legacy/`](../archive/agents-legacy/) sebagai bukti historis dan **bukan instruksi aktif**.

## Dokumen aktif

1. [Rencana induk](./portfolio-master-plan.md) — stack, status, keputusan, hal terbuka.
2. [Inventaris project](./project-inventory.md) dan [referensi halaman/CMS](./pages-cms-reference.md).
3. [Arsitektur](./portfolio-architecture.md) dan [standar kode](./coding-standards.md).
4. [Brief konten](./portfolio-content-brief.md) — fakta pribadi dan batas publikasi.
5. [Brief desain](./portfolio-design-brief.md) — arah visual.
6. [Pola kerja mandor](./mandor-workflow.md) dan [template handoff](./coder-tukang-handoff-template.md).
7. [Tooling lokal](./tooling.md) — RTK.
8. [Handoff HOME-PROJECTS-1](./home-projects-consistency-handoff.md) dan [audit](./home-projects-consistency-audit.md).
9. [Handoff POSTER-BG-1](./poster-background-handoff.md) — background stripe merah–teal.

Skill proyek yang tersisa: `.agents/skills/mandor`, `.agents/skills/coder-tukang`, `.agents/skills/copywriting`.

## Aturan kerja singkat

- Mandor menulis rencana/handoff/audit Markdown; coder mengubah source, tes, dan UI.
- Task kecil: satu Handoff Brief lima field + spec tertarget. Tidak perlu wave doc/full suite.
- Gate normal: `check`, `lint`, `typecheck`, spec tertarget, `git diff --check`. Full `test:api` hanya sebelum PR/release.
- Jangan menjalankan beberapa sesi agent pada worktree yang sama.
- Handoff/audit maksimal satu halaman; jangan salin source atau log penuh.

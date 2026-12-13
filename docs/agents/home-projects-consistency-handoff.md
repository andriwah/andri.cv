# Handoff — konsistensi tipografi Proyek + empty state Home

Tanggal: 13 Desember 2026 · Branch `codex/portfolio-rewrite` · Baseline `c31765a`

## HOME-PROJECTS-1 — Samakan judul Proyek dan tampilkan empty state

- **Task ID & Tujuan:** HOME-PROJECTS-1; samakan tipografi judul section Proyek di Home dengan judul section lain, dan tampilkan empty state "No projects yet/Belum ada proyek" ketika belum ada proyek terbit, bukan empat kartu placeholder.
- **Target Files:** `src/modules/projects/components/home-projects-section.tsx`; `tests/api/project-order-delete.spec.ts`; test lain yang mengassert 4 placeholder Home tanpa proyek (`tests/api/projects.spec.ts` bila relevan). Jangan ubah `src/modules/projects/home-projects.ts` atau `project-list.tsx` kecuali benar-benar perlu; jangan ubah copy i18n.
- **Context / Kontrak:**
  - Judul Proyek saat ini memakai `font-display text-type-home-project-display ... whitespace-nowrap`. Ganti tipografinya dengan kelas yang sama seperti `#stack-title`/`#experience-title`: `text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]`. Pertahankan container, alignment kanan desktop, id `work-title`, dan testid yang ada. Hapus `whitespace-nowrap` bila menyebabkan overflow.
  - Empty state: bila `cards` bukan `null` dan tidak ada kartu `kind === 'published'`, jangan render grid placeholder. Render blok empty yang memakai `m.projects_empty_heading` dan `m.projects_empty_description`, dengan gaya blok empty halaman Projects: `border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)]`, heading `text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase`, deskripsi memakai gaya body yang sama. Tidak perlu CTA "Kembali ke Home"/"Jurnal" di Home; CTA "Lihat semua proyek" yang sudah ada tetap.
  - `cards === null` tetap menampilkan `m.projects_unavailable`. Proyek 1–3 tetap menampilkan kartu terbit + placeholder seperti sekarang. Halaman Projects tidak berubah.
- **Acceptance Criteria:**
  - Home tanpa proyek terbit (ID/EN, light/dark, 1440 dan 390): heading "Belum ada proyek."/"No projects yet." dan deskripsinya terlihat; jumlah `[data-testid="home-project-card"]` = 0; tidak ada overflow horizontal; judul "Proyek" tetap ada.
  - Home dengan ≥1 proyek terbit: grid dan jumlah kartu tetap sesuai perilaku lama; Home dengan `projects === null` tetap menampilkan alert unavailable.
  - Judul Proyek memakai tipografi yang sama dengan Stack/Experience (kelas yang sama); screenshot 1440 dan 390.
  - Update assertion test yang mengharapkan 4 placeholder saat kosong menjadi empty state; tambahkan assertion heading/deskripsi empty dan tidak ada kartu. Jalankan `bun run check`, `bun run lint`, `bun run typecheck`, dan `bun run test:api tests/api/project-order-delete.spec.ts tests/api/projects.spec.ts`.
- **Output yang Diminta:** diff/ringkasan perubahan, hasil command aktual, path screenshot, dan batas verifikasi di `docs/agents/home-projects-consistency-tukang-handoff.md`; berhenti untuk audit Mandor, tanpa commit/push/deploy.

## Prompt siap kirim kepada coder/tukang

```text
Setup coder/tukang untuk /home/andriwah/craft/andri.cv, branch codex/portfolio-rewrite (baseline c31765a). Kerjakan HOME-PROJECTS-1.

Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/coding-standards.md, dan docs/agents/home-projects-consistency-handoff.md.

Scope:
1. Di src/modules/projects/components/home-projects-section.tsx, samakan tipografi h2 #work-title dengan judul section Stack/Experience (text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about dan override mobile yang sama). Pertahankan layout, id, dan testid. Hindari whitespace-nowrap yang menyebabkan overflow.
2. Bila cards bukan null dan tidak ada kartu published, tampilkan empty state memakai m.projects_empty_heading + m.projects_empty_description dengan gaya blok empty di halaman Projects (border-y, padding, tipografi heading/deskripsi yang sama), bukan 4 kartu placeholder. cards === null tetap alert projects_unavailable. Proyek 1–3 tetap memakai placeholder seperti sekarang.
3. Jangan ubah copy i18n, schema/API, halaman Projects, atau dependency.

Update test yang mengassert 4 placeholder Home saat kosong (tests/api/project-order-delete.spec.ts dan spec lain yang relevan) menjadi empty state baru. Tambahkan assertion heading/deskripsi empty dan kartu = 0. Jalankan bun run check, bun run lint, bun run typecheck, bun run test:api tests/api/project-order-delete.spec.ts tests/api/projects.spec.ts, dan simpan screenshot 1440/390 di .tools/state/home-projects/.

Tulis handoff ringkas di docs/agents/home-projects-consistency-tukang-handoff.md: perubahan, hasil command aktual, screenshot, batas verifikasi. Berhenti untuk audit Mandor. Jangan commit, push, PR, atau deploy.
```

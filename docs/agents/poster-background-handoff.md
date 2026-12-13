# Handoff — Poster stripe background

Tanggal: 13 Desember 2026 · Branch `codex/portfolio-rewrite` · Baseline `f66e138`

Keputusan Andri: background publik memakai stripe vertikal merah–teal dari referensi poster; konten tetap di panel kertas/cream agar terbaca. Stripe sama di light dan dark mode.

## POSTER-BG-1 — Background stripe full page

- **Task ID & Tujuan:** POSTER-BG-1; terapkan background stripe vertikal `#EA3333`/`#044B4B` full page dengan panel konten cream, hanya pada halaman publik.
- **Target Files:** `src/styles.css`; komponen frame publik baru `src/components/public-page-frame.tsx` (bila dipakai); `src/modules/profile/components/public-profile.tsx`; `src/modules/projects/components/project-list.tsx`; `src/routes/journal.index.tsx`; `src/routes/projects.$slug.tsx`; `src/components/public-message-state.tsx`/`src/routes/__root.tsx` untuk 404; satu spec fokus `tests/api/poster-background.spec.ts` (atau perluasan spec publik yang sudah ada). Jangan ubah admin/CMS, schema/API, copy, dependency.
- **Context / Kontrak:**
  - Token baru: `--poster-red: #ea3333`, `--poster-teal: #044b4b`, `--poster-cream: #fae3c1`, lebar stripe `clamp(2rem, 3.2vw, 3rem)` per warna (rasio 1:1).
  - `.public-canvas`: `min-height: 100vh`, padding `clamp(0.75rem, 2vw, 1.5rem)`, background `repeating-linear-gradient(90deg, red 0 → teal → red)`.
  - Panel: `.editorial-shell` di dalam canvas memakai `background: var(--poster-cream)` di light mode dan `var(--editorial-paper)` di dark mode; border tipis `var(--editorial-rule)`; sudut tetap tajam. Teks tetap memakai token ink/body yang ada.
  - Halaman publik: Home, Projects index/detail, Jurnal, 404. Admin dan halaman CMS tidak boleh mendapat stripe. Preview publik boleh mengikuti tampilan publik.
  - Stripe hanya dekoratif; tidak menambah overflow horizontal, tidak mengubah fokus, keyboard, reduced-motion, atau performa Motion.
- **Acceptance Criteria:**
  - 1440 dan 390, light/dark: stripe terlihat di sekeliling panel pada Home, Projects, Jurnal, 404; panel cream (light) / gelap (dark); teks dan CTA tetap terbaca; tidak ada overflow horizontal.
  - Admin tidak memiliki `.public-canvas`.
  - Test: `.public-canvas` ada di halaman publik, background-image mengandung kedua warna; panel background sesuai tema; tidak ada overflow di 320/390/1440; 404 ikut memakai canvas.
  - Jalankan `bun run check`, `bun run lint`, `bun run typecheck`, `bun run test:api tests/api/poster-background.spec.ts` dan spec publik yang terdampak; simpan screenshot di `.tools/state/poster-background/`.
- **Output yang Diminta:** diff/ringkasan, hasil command aktual, path screenshot, dan batas verifikasi di `docs/agents/poster-background-tukang-handoff.md`; berhenti untuk audit, tanpa commit/push/deploy.

## Prompt siap kirim kepada coder/tukang

```text
Setup coder/tukang untuk /home/andriwah/craft/andri.cv, branch codex/portfolio-rewrite (baseline f66e138). Kerjakan POSTER-BG-1.

Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/coding-standards.md, dan docs/agents/poster-background-handoff.md.

Terapkan background stripe vertikal #EA3333 dan #044B4B (lebar sama, clamp(2rem,3.2vw,3rem)) full page pada halaman publik: Home, Projects index/detail, Jurnal, dan 404. Konten berada di panel cream #FAE3C1 di light mode dan panel gelap existing di dark mode; stripe sama di kedua tema. Gunakan class .public-canvas + .editorial-shell (boleh komponen frame bersama). Admin/CMS tidak boleh mendapat stripe. Jangan ubah copy, schema/API, dependency, atau perilaku Motion/fokus.

Tambahkan test fokus untuk .public-canvas, kedua warna stripe, panel per tema, 404, admin tanpa canvas, dan tidak ada overflow di 320/390/1440. Jalankan bun run check, bun run lint, bun run typecheck, dan spec publik yang terdampak. Simpan screenshot 1440/390 light/dark Home, Projects, Jurnal, 404 di .tools/state/poster-background/.

Tulis handoff ringkas di docs/agents/poster-background-tukang-handoff.md dan berhenti untuk audit Mandor. Jangan commit, push, PR, atau deploy.
```

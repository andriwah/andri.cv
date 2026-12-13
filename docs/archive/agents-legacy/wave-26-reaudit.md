# Re-audit Wave 26 — konsistensi halaman Jurnal

Tanggal: 8 Desember 2026. Baseline `4e0c1b4`, branch `codex/portfolio-rewrite`. **Status: BELUM LULUS.**

## Koreksi audit

Audit Wave 26 sebelumnya terlalu cepat lulus. Checklist-nya memeriksa keberadaan kicker/heading/empty state/footer/noindex, tetapi **tidak membandingkan token tipografi, panel, dan CTA Jurnal dengan Projects/Home**. Halaman Jurnal memang belum sepenuhnya memakai sistem desain project.

## Temuan

### [P2] Jurnal tidak memakai resep tipografi dan CTA Projects/Home

Bandingkan [journal.index.tsx](../../src/routes/journal.index.tsx) dengan empty state Projects di [project-list.tsx](../../src/modules/projects/components/project-list.tsx):

1. **H1 Jurnal** hanya memakai `text-type-project-index ... uppercase`; Projects juga memakai `max-w-[12ch]` dan `max-[720px]:text-type-project-index-mobile`. Judul Jurnal tidak punya batas lebar/mobile scale yang sama.
2. **Panel empty** memakai `journal-empty border-t` dan `py-12`; Projects memakai panel `border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)]`.
3. **Heading empty** memakai `text-type-preview-heading` — token preview/admin (1,5–2,5rem) — bukan heading publik `text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase`. Di screenshot 390 px, heading Jurnal tampil lebih ringan/normal dibanding “BELUM ADA PROYEK.”.
4. **Deskripsi empty** memakai `text-editorial-body leading-editorial-journal` (legacy) tanpa `max-w`; Projects memakai `text-type-editorial-body leading-editorial-body` + `max-w-[52ch]`.
5. **Tautan empty** adalah `<a>` polos tanpa class CTA sistem; Projects memakai `min-h-11`, `border-y`, fokus, dan arrow. Screenshot 390 px memperlihatkan link Jurnal tanpa border/fokus CTA.
6. **Kicker Jurnal** hanya “Catatan” tanpa metadata kanan (count) seperti “Arsip proyek + 05” pada Projects.

Ini bukan sekadar preferensi: token preview, line-height legacy, dan CTA polos membuat Jurnal tidak konsisten dengan halaman lain yang sudah memakai sistem editorial.

### [P3] 404 generik belum memakai landmark `<main>`

`PublicMessageState` full-screen membungkus 404 dalam `<div>`, bukan `<main>`; project not-found sudah berada di dalam `<main>` route. Perbaiki sekalian saat revisi.

### [P3] Copy unavailable project berulang

State unavailable memakai `project_server_error` sebagai judul dan `projects_unavailable` sebagai deskripsi; keduanya pesan error serupa. Bisa dipadatkan pada revisi yang sama.

## Bukti

- Screenshot `journal-empty-id-light-1440.png` dan `journal-empty-id-light-390.png` menunjukkan heading empty normal-weight dan link polos.
- Pembanding `projects-index-empty-id-light-1440.png` menunjukkan heading section heavy/uppercase, panel border-y, dan CTA bergaris.
- Static gate/full suite tetap hijau; masalahnya konsistensi visual/sistem, bukan regresi fungsional.

## Keputusan

**BELUM LULUS.** Wave 26 perlu revisi Jurnal (utama) dan 404 landmark (sekalian) sebelum dinyatakan selesai. Commit sumber Wave 26 yang sudah ada tidak diubah; revisi diserahkan sebagai commit lanjutan.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi Wave 26 pada branch codex/portfolio-rewrite (baseline commit 4e0c1b4). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/wave-26-handoff.md, docs/agents/wave-26-audit.md, dan docs/agents/wave-26-reaudit.md. Fokus: halaman Jurnal belum konsisten dengan sistem desain Projects/Home; jangan ubah CMS/personal content.

1. Samakan H1 Jurnal dengan Projects index: `max-w-[12ch]`, `text-type-project-index`, `font-editorial-heavy`, `leading-editorial-section`, `tracking-editorial-display`, `uppercase`, dan `max-[720px]:text-type-project-index-mobile`.
2. Samakan kicker Jurnal dengan pola Projects: row `flex justify-between`, “Catatan” di kiri, count `00` di kanan (tabular-nums). Pertahankan skip link/nav/footer/noindex.
3. Samakan panel empty Jurnal dengan empty Projects: `border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)]`; heading memakai `text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase`; deskripsi memakai `text-type-editorial-body leading-editorial-body` + `max-w-[52ch]`; links memakai CTA sistem yang sama (min-h-11, border-y, hover/focus, arrow).
4. Samakan spacing main Jurnal dengan Projects (`pb-24 pt-[clamp(4rem,10vw,8rem)]` atau setara yang konsisten); pastikan 320/390 tanpa overflow.
5. Ekstrak class CTA publik yang saat ini duplikat di Projects empty/PublicMessageState/project detail footer (mis. `publicCtaLinkClass` di `src/lib/editorial-classes.ts`) dan pakai di Jurnal/Projects/404/artikel footer.
6. Perbaiki 404 generik: `PublicMessageState` full-screen harus menghasilkan landmark `<main>` (atau NotFoundPage membungkusnya), sementara project not-found tetap di dalam `<main>` route. Tambah assertion landmark main.
7. Padatkan copy unavailable project bila memungkinkan: satu judul/deskripsi yang jelas, tanpa dua kalimat error berulang.
8. Perbarui tes Jurnal/Wave 26: assert class/token heading empty, CTA class/min-height/focus, H1 mobile class, count 00, 320/390 no overflow; screenshot baru di `.tools/state/wave-26/` (atau wave-26-revisi). Jalankan lint, typecheck, build, test:api penuh TIGA KALI, isolated Home TIGA KALI, prettier file yang diubah, git diff --check, db:generate no changes. Jangan commit, push, atau deploy; berhenti untuk audit ulang.
```

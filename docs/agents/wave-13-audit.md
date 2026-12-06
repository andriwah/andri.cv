# Audit Wave 13 — ukuran peta Home

Status: **LULUS** · 6 Desember 2026. Baseline `ddefe18`. Audit ulang menutup blocker menu burger.

## Spec

Perubahan ukuran peta sesuai target: 1440 px +11,02%; 768 px +10,94%; 390/320 px +6,94%. Diff hanya mengubah lebar peta Home, kolom hero, dan CSS responsif. Badge, SVG, galeri, dan varian compact tidak diubah. Bukti browser tukang mencakup 16 kombinasi viewport/bahasa/tema sebelum dan sesudah tanpa overflow atau tabrakan.

## Standards dan penutupan blocker

Tidak tampak pelanggaran standar pada source yang diubah. Kegagalan menu burger disebabkan klik sebelum hidrasi React selesai. Tombol SSR kini disabled sampai `useEffect` menandai hidrasi selesai; tes memeriksa markup SSR, klik, Enter, Escape, dan penutupan menu. Mandor menjalankan ulang tes Wave 11/12: **3/3 lulus**. `bun run check`, `typecheck`, `lint`, `build`, dan `git diff --check` juga lulus.

## Keputusan

**LULUS.** Wave 13 boleh di-commit lokal setelah staged diff diperiksa. Dua SVG dummy besar milik Andri tetap untracked.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi temuan audit Wave 13 pada branch codex/portfolio-rewrite. Baca docs/agents/wave-13-handoff.md, docs/agents/wave-13-audit.md, AGENTS.md, skill coder-tukang, dan coding-standards.md. Perubahan ukuran peta sudah sesuai target; pertahankan.

Diagnosis kegagalan berulang tests/api/wave-11.spec.ts:140: setelah klik burger pada 390 px, aria-expanded tetap false. Reproduksi dan cari penyebab nyata (state/menu, selector, hydration, timing, atau isolasi tes). Perbaiki penyebab terkecil yang terbukti, jangan melonggarkan assertion atau menambah retry untuk menutupi bug. Uji alur menu buka/tutup dengan keyboard dan klik serta regresi peta pada 320/390/768/1440 px. Jalankan check, typecheck, lint, build, tes Playwright Wave 11/12 dan tes relevan lain, git diff --check. Perbarui docs/agents/wave-13-tukang-handoff.md dengan penyebab, diff, hasil gate aktual, dan bukti browser. Jangan commit/push/deploy; serahkan untuk audit ulang.
```

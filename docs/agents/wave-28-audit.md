# Audit Wave 28 — Lighthouse

11 Desember 2026 · Branch `codex/portfolio-rewrite` · Baseline `d96ab64` · **LULUS**.

## Spec

Dimensi peta fallback dan prioritas hero tersedia di HTML awal. Peta CMS memakai kotak proporsional dengan object-contain; fixture potret dan lanskap serta akses preview privat diperiksa dalam tes dan bukti browser. Laporan Lighthouse JSON dan HTML sebelum/sesudah tersedia untuk tiga run mobile dan desktop. Audit discovery mobile berubah lulus. Redirect dan hydration diperiksa dalam browser bersih. SEO lokal tetap noindex.

Median mobile LCP 1054 → 1053 ms tidak membuktikan perbaikan praktis. Median TBT 0 → 25 ms meningkat dengan variasi antar-run; penyebab tidak terbukti. Pengukuran memakai preview lokal dan fallback, sehingga tidak membuktikan performa konten final atau produksi. Kompresi HTML dan JS tidak terpakai tetap peluang terbuka. Rincian ada di [handoff tukang](./wave-28-tukang-handoff.md).

## Standards

Tidak ditemukan blocker. Assertion SSR di `tests/api/profile.spec.ts` bergantung pada urutan atribut HTML, sehingga perubahan serializer yang setara dapat menyebabkan kegagalan palsu. Ini saran non-blocking.

## Pemeriksaan mandor

`bun run check`, `bun run lint`, `bun run typecheck`, `bun run build`, dan `git diff --check` lulus. `bun run test:api tests/api/profile.spec.ts tests/api/seo.spec.ts` lulus 9/9 dalam 1,6 menit. Artefak Lighthouse dan bukti peta potret diperiksa; pengukuran Lighthouse tidak diulang oleh mandor. Diff terbatas pada komponen peta, tes profil dan dokumen wave. Siap commit lokal.

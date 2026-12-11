# Wave 28 — Lighthouse Home sebelum motion

Baseline `d96ab64`, branch `codex/portfolio-rewrite`. Mandat Andri pada 11 Desember 2026 adalah memperbaiki temuan Lighthouse sebelum motion. Sumber lokal di Downloads adalah `summary-lighthouse-mobile.pdf` dan `summary-lighthouse-dektop.pdf`.

| Hasil laporan                                      | Mobile             | Desktop                                      |
| -------------------------------------------------- | ------------------ | -------------------------------------------- |
| URL akhir                                          | /id                | / (laporan memperingatkan redirect dari /id) |
| Performance / Accessibility / Best Practices / SEO | 67 / 100 / 96 / 66 | 88 / 100 / 96 / 66                           |
| FCP / LCP                                          | 1,4 s / 4,1 s      | 0,4 s / 0,4 s                                |
| TBT / CLS                                          | 840 ms / 0         | 240 ms / 0                                   |
| Speed Index / transfer total                       | 1,4 s / 15.202 KiB | 1,8 s / 15.099 KiB                           |

## Diagnosis dan urutan kerja

1. Ambil baseline baru dari hasil build sebelum edit. PDF memperlihatkan modul dev seperti `/src/styles.css`, resource Vite dan ekstensi Chrome. Estimasi minifikasi sekitar 11 MiB, JS tidak terpakai sekitar 1,1 MiB, waktu main thread, duplikasi dan long tasks perlu divalidasi di build produksi. Jalankan build/preview di loopback pada port terpisah, pastikan respons SSR dan aset build benar, pakai profil Chromium bersih, konfigurasi Lighthouse, konten, tema, bahasa, cache dingin, throttling, dan URL akhir identik sebelum/sesudah. Periksa redirect awal /id ke / dengan cookie baru dan sesudah hydration. Catat URL final, bahasa, canonical dan aturan router. Perbaiki hanya jika perilaku bahasa melanggar kontrak ID/EN.
2. Mobile hlm. 2 dan diagnostik dimensi menunjukkan gambar LCP `/indonesia-map.svg`. Di `src/modules/profile/components/public-identity-map.tsx` peta sudah ada dalam HTML dan tidak lazy, tetapi tidak diberi ukuran intrinsik atau prioritas. SVG fallback memiliki viewBox 920 × 355. Pasang dimensi sesuai rasio asli dan berikan prioritas tinggi hanya pada kandidat hero yang relevan. Periksa request di trace, hindari preload ganda atau memberi prioritas semua gambar. Untuk peta CMS, gunakan dimensi media sebenarnya bila tersedia atau kotak responsif dengan rasio yang disengaja dan gambar utuh. Periksa fallback, peta CMS potret/lanskap, tampilan compact dan media preview privat.
3. Mobile hlm. 3 menunjukkan rantai dokumen → CSS → Bebas Neue TTF, estimasi render blocking 320 ms (desktop 60 ms), dan dokumen tanpa kompresi. Di trace build, periksa font yang benar-benar dipakai di atas lipatan, CSS, biaya hydration, reflow dan sumber long task. Prioritaskan penyebab terukur. Pertimbangkan WOFF2 lokal bila pengukuran mendukung dan lisensi mengizinkan; cek glyph ID/EN. Catat ukuran transfer, encoding dan aset terbesar. Jika kompresi bergantung pada reverse proxy produksi, catat sebagai tindak lanjut terpisah. Tidak ada deployment dalam wave ini.
4. Best Practices 96. Mobile hlm. 38 menunjukkan hydration mismatch dengan atribut tambahan `bis_skin_checked` dan sumber `installHook.js`. Uji tanpa ekstensi di dev dan build, termasuk tema terang/gelap dan bahasa ID/EN. Jika muncul lagi, temukan beda SSR/client dan perbaiki sumbernya. Jangan menekan error console atau memperluas suppressHydrationWarning untuk meluluskan audit.
5. SEO 66. Laporan menandai meta robots dan robots.txt memblokir indexing. Lokal memang memakai `SEO_INDEXING_ENABLED=false`; pertahankan. Verifikasi perilaku indexing aktif hanya dengan konfigurasi proses tes terisolasi dan cek halaman privat tetap noindex. Accessibility 100 dan CLS 0 dipakai sebagai pembanding regresi.

## Penerimaan dan bukti

- Artefak Lighthouse HTML/JSON sebelum dan sesudah di direktori ignored `.tools/state/wave-28/`, bukan PDF ringkas saja. Tiga run per perangkat per kondisi; laporkan median FCP, LCP, TBT, CLS, Speed Index, skor, URL akhir, versi browser/Lighthouse dan preset. Catat setiap temuan sebagai tertutup, khusus dev/ekstensi, konfigurasi yang disengaja, atau masih terbuka dengan bukti.
- Peta fallback punya dimensi di HTML awal, layout peta CMS proporsional, dan prioritas request sesuai kandidat LCP. Pastikan Home ID/EN tetap terbaca di desktop/HP serta media privat tetap terlindungi. Nilai LCP/TBT dibandingkan terhadap baseline build yang setara. Jelaskan setiap regresi dan variasi antar-run.
- Lampirkan hasil check, lint, typecheck, build, tes profil dan SEO yang relevan serta git diff --check. Dokumentasikan batas bukti lokal, terutama transport produksi. Mandor mengaudit diff dan bukti sebelum commit.

## Prompt siap kirim kepada coder/tukang

```text
Setup coder/tukang di branch codex/portfolio-rewrite, baseline d96ab64. Baca AGENTS.md, skill coder-tukang, docs/agents/coding-standards.md dan docs/agents/wave-28-handoff.md. Kerjakan Wave 28 sebelum motion.

Ambil baseline Lighthouse dari build produksi lokal dengan browser bersih untuk Home mobile dan desktop. Ikuti matriks, diagnosis dan kriteria penerimaan pada handoff. Perbaiki dimensi/prioritas peta LCP dengan mempertimbangkan rasio aset CMS. Telusuri CSS/font, JS/hydration, redirect bahasa dan kompresi berdasarkan trace. Pertahankan noindex lokal, aksesibilitas, privasi preview dan desain editorial.

Jalankan bun run check, bun run lint, bun run typecheck, bun run build, bun run test:api untuk spec profil dan SEO yang relevan, serta git diff --check. Ulangi pengukuran dengan kondisi yang sama. Simpan artefak lokal di .tools/state/wave-28/ dan tulis docs/agents/wave-28-tukang-handoff.md berisi median sebelum/sesudah, diagnosis per temuan, bukti dan keterbatasan. Berhenti untuk audit mandor. Jangan commit, push atau deploy.
```

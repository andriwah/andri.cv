# Audit ulang Wave 15 — migrasi CSS komponen ke Tailwind

Tanggal: 7 Desember 2026. Baseline `7c1e7f1`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti visual

Migrasi sudah menjangkau shell/Home, proyek/jurnal, serta admin/editor/preview. `src/styles.css` turun dari 724 menjadi 297 baris; selector komponen dipindah ke utility Tailwind, token tema/reset/font tetap global, dan dua aturan `body` disatukan. Perbaikan select media pada editor profil menghilangkan overflow 320 px.

Dua blocker bukti sebelumnya **ditutup**. Matriks baru `.tools/state/wave-15/revision-2/{before,after}/` memakai fixture/route/tema/viewport/scroll yang sama dan menunggu konten, CSS, font, serta gambar siap. Pemeriksaan piksel mandor pada pasangan daftar proyek ID terang 390 px menunjukkan area kicker dan heading **identik**; hanya area judul kartu berubah. Pasangan editor proyek kini sama-sama berisi proyek sintetis yang sama. Handoff mencatat 128 tangkapan per sisi dan pemeriksaan geometri.

### Temuan sebelumnya yang ditutup

1. **[P1] Bobot judul kartu daftar proyek — ditutup.** [project-list.tsx](../../src/modules/projects/components/project-list.tsx) kini memakai `font-normal`; tes browser memastikan bobot judul 400. Audit bobot tambahan juga mengembalikan link bahasa aktif ke 750 dan heading Jurnal ke 850. Pasangan screenshot `.tools/state/wave-15/revision-3/` memakai fixture sama untuk ID/EN, terang/gelap, 1440/390/320 px.
2. **[P1] Overflow preview proyek ID 320 px — ditutup.** Heading preview memakai `wrap-anywhere` pada [editorial-classes.ts](../../src/lib/editorial-classes.ts), sehingga kata panjang membungkus di dalam kolom. Geometri revision-3 menunjukkan lebar dokumen turun dari 321 menjadi 320 px; tes browser memeriksa preview ID/EN pada 320/390 px di kedua tema, termasuk posisi heading, ringkasan, dan isi.

## Standards dan gate

Mandor mengulang `bun run check`, `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, dan `./scripts/rtk git diff --check`; semuanya lulus, termasuk **34/34** tes API. Source/tes revisi, geometri, dan pasangan screenshot yang relevan diperiksa. Handoff menyatakan enam SVG asli Andri tidak diubah; tetap untracked dan tidak akan dimasukkan commit. `docs/agents/wave-14-audit.md` hanya berubah karena format tabel Prettier.

## Keputusan

Wave 15 **LULUS**. Tidak ada temuan aktif dalam scope migrasi Tailwind. Mandor dapat membuat commit lokal untuk file wave yang telah diaudit; enam SVG asli Andri tetap lokal.

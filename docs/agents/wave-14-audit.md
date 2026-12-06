# Audit ulang Wave 14 — Projects Home

Tanggal: 6 Desember 2026. Baseline `b726e17`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan visual

Koreksi Andri tentang Website/GitHub **selesai**: [public-profile.tsx](../../src/modules/profile/components/public-profile.tsx) sekarang memakai `justify-end` pada aksi setiap kartu. Screenshot [desktop](../../.tools/state/wave-14/after-controls-right/empty-id-light-1440.png) dan [ponsel](../../.tools/state/wave-14/after-controls-right/empty-id-light-390.png) menunjukkan tombol di tepi kanan; judul/deskripsi tetap di kiri. Assertion [geometri](../../tests/api/project-order-delete.spec.ts) memeriksa inset dan tepi kanan pada 1440/390 px untuk empat kartu, dua bahasa, dua tema. Tombol disabled tanpa href/aksi. Grid tanpa gap, urutan gambar, heading kanan pada desktop, CTA kecil kanan, dan layout ponsel tampak sesuai keputusan terbaru.

Regresi empty state profil **selesai**: [profile.spec.ts](../../tests/api/profile.spec.ts) kini memeriksa respons proyek kosong, empat placeholder, tidak adanya link detail dummy, profil terbit, dan CTA yang membuka daftar proyek. Tes tersebut lulus dalam suite penuh. Penambahan test fixture Home telah dirapikan; kontrak penting masih tercakup.

## Standards dan gate aktual

| Gate                                                                  | Hasil mandor                                                                              |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `bun run check`, `bun run lint`, `bun run typecheck`, `bun run build` | Lulus, exit 0.                                                                            |
| `./scripts/rtk git diff --check`                                      | Lulus, exit 0.                                                                            |
| `bun run test:api` penuh                                              | **Lulus: 34/34**, exit 0, dijalankan ulang oleh mandor setelah perbaikan. |
| Tes pengurutan proyek dijalankan berulang oleh tukang                  | Lulus 5/5; laporan handoff mencatat perintah dan diagnosis. |

### Temuan sebelumnya yang ditutup

1. **[P1] Sinkronisasi tes pengurutan proyek — ditutup.** [readPageSlugs](../../tests/api/project-order-delete.spec.ts) kini menunggu URL, `html[lang]`, jumlah tautan bertanda, dan tautan pertama terlihat sebelum `evaluateAll`. Semua pemanggil memasok URL dan jumlah yang diharapkan; assertion urutan slug tetap exact. Tidak ada sleep atau error yang ditelan. Tes berulang dan suite penuh lulus.

`src/styles.css` masih memiliki styling komponen lama. Projects Home Wave 14 sudah menggunakan Tailwind; migrasi lintas fitur dan pemeriksaan dua aturan `body` direncanakan dalam [Wave 15](wave-15-tailwind-handoff.md), setelah Wave 14 lulus. CSS fondasi seperti import, font-face, token tema, theme mapping, reset/base, dan reduced motion memang boleh tetap.

## Keputusan

Wave 14 **LULUS**. Visual, kontrak CMS/dummy, privasi draft, link, i18n, responsivitas, dan gate telah diverifikasi. Tidak ada temuan aktif dalam scope Wave 14. Mandor dapat membuat commit lokal terpilih; aset SVG asli milik Andri tetap di worktree karena runtime memakai turunan WebP. Wave 15 tetap rencana terpisah.

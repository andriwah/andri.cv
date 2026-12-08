# Audit Wave 25 — Contact buttons dari CMS

Tanggal: 8 Desember 2026. Baseline `6d0317c`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti

- Contact Section `05` selalu tampil; judul/kicker/subcopy tetap hardcode. Default tiga tombol disabled (Email, GitHub, LinkedIn), bukan tautan.
- `contactButtons` dari CMS: label ID/EN, kind email/github/linkedin/cv/custom, href, enabled; maks 6; admin tambah/hapus/naik/turun.
- Tombol aktif menjadi `<a>`: email `mailto:`, GitHub/LinkedIn/custom https host sesuai, CV memakai `cvMediaId` publik/preview; external `target="_blank"`/`rel="noreferrer"`. Disabled tetap `<button disabled>` tanpa href.
- Tombol pertama primer, sisanya sekunder. Subcopy email hanya jika ada email aktif; header CTA tetap `profile.contact.email`; footer/logo tidak berubah.
- Validasi server: email/URL invalid → 400; maks 6; CV aktif tanpa media → publish 400. Draft tidak bocor; publish membawa daftar tombol.
- Screenshot 32 file `contact-{empty,published}` di `.tools/state/wave-25/`; empty 1440 ID light, published 1440 ID light, dan published 390 EN dark diperiksa langsung.
- Tidak ada migrasi DB/route API baru; `db:generate` tidak menemukan schema drift. `indonesia-map.svg` tetap.

## Gate aktual

| Perintah                               | Hasil aktual                                                   |
| -------------------------------------- | -------------------------------------------------------------- |
| `bun run lint`                         | Lulus, exit 0                                                  |
| `bun run typecheck`                    | Lulus, exit 0                                                  |
| `bun run build`                        | Lulus, exit 0                                                  |
| `bun run test:api` penuh — run 1       | **Lulus 40/40**, exit 0 (2,8 menit)                            |
| `bun run test:api` penuh — run 2       | **Lulus 40/40**, exit 0 (2,7 menit)                            |
| `bun run test:api` penuh — run 3       | **Lulus 40/40**, exit 0 (2,8 menit)                            |
| Tes Home isolated — run 1/2/3          | Lulus 1/1 ×3 (17,5 / 17,6 / 17,7 detik)                        |
| `bunx prettier --check` file perubahan | Lulus, exit 0                                                  |
| `./scripts/rtk git diff --check`       | Lulus, exit 0                                                  |
| `bun run db:generate`                  | No schema changes                                              |
| `bun run check`                        | Gagal hanya karena `.claude/settings.local.json` tooling lokal |

## Catatan non-blocking

- Enam SVG sumber yang sebelumnya untracked (`Image*`, `dummy-image-grid-*.svg`) sudah tidak ada di `public/`; handoff mencatat hilang dan menyatakan tukang tidak menghapusnya. Tidak ada referensi runtime, `indonesia-map.svg` tetap. Ini konsisten dengan instruksi “hapus image dummy”, tetapi jika sumbernya masih dibutuhkan, pulihkan dari backup lokal karena file tidak pernah masuk Git.
- Tes Home CTA sekarang mengaktifkan tautan dengan keyboard Enter setelah hidrasi, bukan `click()`. Navigasi dan fokus tetap di-assert; jalur pointer click tidak lagi eksplisit diuji. Tidak memblokir wave.
- Pesan validasi contact button masih berbahasa Indonesia; audit copy Wave 26 dapat membuatnya mengikuti locale admin.

## Keputusan

Wave 25 **LULUS.** Mandor dapat men-stage schema/form/messages/public Contact buttons, tes, handoff, dan audit lalu membuat commit lokal. Tidak ada push atau deployment.

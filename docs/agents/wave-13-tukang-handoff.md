# Handoff tukang — Wave 13: ukuran peta hero Home

Tanggal: 2026-12-06 · Branch: `codex/portfolio-rewrite`
Mandat sumber: [wave-13-handoff.md](wave-13-handoff.md) · Audit: [wave-13-audit.md](wave-13-audit.md)

## Cakupan

- Membesarkan peta Indonesia normal pada hero Home sekitar 10–12% di desktop/tablet dan 5–8% di ponsel.
- Menjaga ukuran badge, SVG, grid gambar, konten, dan varian `compact`.
- Tidak ada perubahan di luar scope Wave 13. Dua SVG `public/dummy-image-grid-4.svg` dan `public/dummy-image-grid-8.svg` tetap sebagai file untracked yang sudah ada sebelum pekerjaan ini.

## Perubahan

| File                                                     | Perubahan dan alasan                                                                                                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/profile/components/public-identity-map.tsx` | Menandai figure peta normal dengan `editorial-map-home` dan menaikkan batas lebar dari 30rem ke 35.5rem. Jalur `compact` tetap persis menggunakan kelas sebelumnya.                         |
| `src/modules/profile/components/public-profile.tsx`      | Menambah porsi kolom peta hero dari `0.55fr` ke `0.65fr`, agar batas kolom tidak menghalangi ukuran baru di desktop.                                                                        |
| `src/styles.css`                                         | Menambahkan batas 35.5rem khusus untuk peta Home; pada layar kecil, menaikkan lebar dari `min(72vw,18rem)` ke `min(77vw,19.5rem)`. Aturan badge, SVG, tema, dan galeri gambar tidak diubah. |
| `src/modules/profile/components/public-navigation.tsx`   | Menonaktifkan tombol burger pada HTML SSR sampai efek client menandakan hidrasi selesai, agar klik awal tidak hilang sebelum handler React terpasang.                                       |
| `tests/api/wave-11.spec.ts`                              | Memeriksa atribut `disabled` pada markup server, kesiapan tombol setelah hidrasi, pembukaan dengan klik dan Enter, serta penutupan dengan Escape dan klik.                                  |
| `.agents/skills/coder-tukang/LESSONS.md`                 | Menambahkan pelajaran berbasis temuan audit tentang kontrol SSR sebelum hidrasi.                                                                                                            |
| `docs/agents/wave-13-tukang-handoff.md`                  | Mencatat perubahan peta dan diagnosis/fix menu, pengukuran, screenshot, gate, dan status.                                                                                                   |

## Bukti kriteria dan temuan audit

Skrip verifikasi browser lokal `.tools/state/wave-13/verify-home-map.ts` mengambil bounding box dan screenshot sebelum/sesudah pada 4 viewport × 2 bahasa × 2 tema (16 keadaan pada setiap tahap). Semua halaman memuat gambar peta; tidak ada page error, console error, horizontal overflow, atau tabrakan peta/badge/judul. Posisi badge tetap terpusat di atas peta. Ukuran badge tetap 268.19 × 38 px di semua viewport.

| Viewport |       Peta sebelum |       Peta sesudah | Perubahan lebar |
| -------: | -----------------: | -----------------: | --------------: |
|  1440 px | 433.31 × 167.19 px | 481.05 × 185.61 px |         +11.02% |
|   768 px | 512.00 × 197.56 px | 568.00 × 219.17 px |         +10.94% |
|   390 px | 280.80 × 108.34 px | 300.30 × 115.88 px |          +6.94% |
|   320 px |  230.39 × 88.89 px |  246.39 × 95.06 px |          +6.94% |

Ukuran di atas identik untuk variasi bahasa dan tema pada viewport yang sama. Aturan `compact` tidak disentuh. Kolom judul desktop menjadi lebih sempit karena ruang kolom peta bertambah; teks judul tetap sama, tidak bertabrakan, dan tidak menyebabkan overflow.

Screenshot lengkap sebelum dan sesudah tersimpan di `.tools/state/wave-13/before/` dan `.tools/state/wave-13/after/`. Contoh pembanding:

| Viewport | Sebelum                                                          | Sesudah                                                         |
| -------: | ---------------------------------------------------------------- | --------------------------------------------------------------- |
|  1440 px | [ID terang](../../.tools/state/wave-13/before/id-light-1440.png) | [ID terang](../../.tools/state/wave-13/after/id-light-1440.png) |
|   768 px | [EN gelap](../../.tools/state/wave-13/before/en-dark-768.png)    | [EN gelap](../../.tools/state/wave-13/after/en-dark-768.png)    |
|   390 px | [ID terang](../../.tools/state/wave-13/before/id-light-390.png)  | [ID terang](../../.tools/state/wave-13/after/id-light-390.png)  |
|   320 px | [EN gelap](../../.tools/state/wave-13/before/en-dark-320.png)    | [EN gelap](../../.tools/state/wave-13/after/en-dark-320.png)    |

Setiap folder berisi semua kombinasi ID/EN dan terang/gelap pada 1440, 768, 390, dan 320 px. Rekaman angka per keadaan ada di `before-measurements.json` dan `after-measurements.json` dalam direktori Wave 13 yang sama.

### Diagnosis blocker menu burger

Kegagalan awal dapat direproduksi: klik Playwright mencapai tombol yang terlihat dan `aria-expanded` tetap `false` sampai assertion gagal. Diagnostik sementara memastikan koordinat klik memang mengenai tombol berukuran 44 × 44 px (pusat x=352, y=44) dan tidak menemukan error console atau page error. Pada checkpoint yang sama dengan layout mobile sudah benar, handler React belum terpasang; menambahkan satu roundtrip browser sebelum klik membuat klik yang sama berhasil. Ini membedakan masalah hidrasi dari selector, overlay, atau layout.

Penyebabnya: server merender tombol sebagai aktif sementara event handler React baru tersedia setelah hidrasi. Klik yang datang lebih awal tidak punya handler untuk mengubah state dan hilang. Perbaikan menambahkan `isHydrated`, mengubahnya menjadi `true` pada `useEffect`, dan memberi `disabled={!isHydrated}` pada tombol. Dengan demikian HTML SSR tidak menawarkan kontrol yang tampak aktif sebelum dapat merespons.

Tes regresi membaca HTML respons SSR dan memastikan tombol burger memiliki atribut `disabled`. Sesudah hidrasi, klik Playwright menunggu actionability normal tombol itu; tes membuka menu dengan klik, menutup dengan Escape, membukanya memakai Enter, dan menutupnya dengan klik. Tidak ada test retry, timeout khusus, atau assertion yang dilonggarkan. Pemeriksaan properti handler internal React hanya dipakai saat diagnosis dan tidak disimpan sebagai assertion.

## Pemeriksaan

| Perintah                                                                                            | Hasil aktual                                                                                                                              |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `./scripts/rtk bypass bun --env-file=.env.local run .tools/state/wave-13/verify-home-map.ts before` | LULUS · exit 0 · 16 keadaan; tangkapan ukuran dan screenshot sebelum perubahan.                                                           |
| `./scripts/rtk bypass bun --env-file=.env.local run .tools/state/wave-13/verify-home-map.ts after`  | LULUS · exit 0 · 16 keadaan; kenaikan ukuran sesuai target, badge tetap, peta termuat, tanpa tabrakan atau overflow.                      |
| `./scripts/rtk bypass bun run check`                                                                | LULUS · exit 0.                                                                                                                           |
| `./scripts/rtk bypass bun run typecheck`                                                            | LULUS · exit 0.                                                                                                                           |
| `./scripts/rtk bypass bun run lint`                                                                 | LULUS · exit 0.                                                                                                                           |
| `./scripts/rtk bypass bun run build`                                                                | LULUS · exit 0.                                                                                                                           |
| `./scripts/rtk bypass bun run test:api tests/api/wave-11.spec.ts tests/api/wave-12.spec.ts`         | LULUS · exit 0 · 3/3 tes lulus, termasuk SSR readiness, klik/keyboard menu, dan regresi grid responsif.                                   |
| `./scripts/rtk bypass bun run test:api tests/api/wave-11.spec.ts`                                   | LULUS · exit 0 · 5 eksekusi mandiri lulus setelah perbaikan, termasuk versi tes final; menu terbuka dan tertutup melalui aksi yang diuji. |
| `./scripts/rtk bypass git diff --check`                                                             | LULUS · exit 0.                                                                                                                           |

Verifikasi browser visual memakai server lokal dengan database dan upload test, bukan data produksi. Tidak ada kredensial yang dicatat dalam bukti.

## Keputusan teknis

- Perubahan diterapkan lewat ukuran layout biasa, bukan `transform: scale()`, supaya peta tidak bertumpuk dengan badge atau judul.
- Kelas khusus membatasi aturan baru ke peta Home; varian `compact` dan gaya umum lain tetap utuh.
- Tidak ada file SVG, konten CMS, badge, grid gambar, tema, link navigasi, atau motion yang diubah. Perubahan menu hanya mengatur kesiapan interaksi burger.
- Hidrasi diperlakukan sebagai batas interaksi: tombol SSR dinonaktifkan sebelum handler siap, lalu dites melalui aksi pengguna tanpa retry.

## Status akhir

- Temuan menu Wave 11 tertutup secara lokal; menunggu audit mandor. Tes Wave 11 lulus 5 kali terpisah setelah fix, dan gabungan Wave 11/12 lulus 3/3.
- Branch: `codex/portfolio-rewrite`; HEAD saat mulai dan selesai: `ddefe18` (branch sudah `ahead 1` dari origin sebelum pekerjaan ini; tidak ada commit baru).
- `git status --short --branch`:

  ```text
  ## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 1]
   M .agents/skills/coder-tukang/LESSONS.md
   M src/modules/profile/components/public-navigation.tsx
   M src/modules/profile/components/public-identity-map.tsx
   M src/modules/profile/components/public-profile.tsx
   M src/styles.css
   M tests/api/wave-11.spec.ts
  ?? docs/agents/wave-13-audit.md
  ?? docs/agents/wave-13-tukang-handoff.md
  ?? public/dummy-image-grid-4.svg
  ?? public/dummy-image-grid-8.svg
  ```

- `git diff --check`: LULUS.
- Tidak commit, push, atau deploy. Siap untuk audit mandor; berhenti di Wave 13.

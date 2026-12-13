# Handoff tukang — hapus current role dari Home

Tanggal: 2026-12-11 · Branch: `codex/portfolio-rewrite`

Mandat: [handoff mandor](./home-current-role-removal-handoff.md)

## Cakupan dan perubahan

- `src/modules/profile/components/public-profile.tsx`: hapus dua baris jabatan dan perusahaan/periode dari Hero dan About beserta variabel render yang tidak lagi dipakai. Komponen sama dipakai Home publik dan preview.
- `tests/api/profile.spec.ts`: periksa Hero dan About pada Home serta preview dalam ID/EN dengan field terisi, penyimpanan field, headline, kontribusi, dan Experience. Sesuaikan assertion fallback lama dan rekam screenshot.
- Field CMS, payload, database, Experience, headline, intro, kontribusi, dan motion tidak diubah. Tidak ada penyimpangan dari mandat.

## Bukti kriteria

Test owner menyimpan fixture sintetis `role`, `employer`, dan `companyPeriod`, membaca kembali ketiganya dari API draft, lalu memeriksa bahwa nilai dan label jabatan tidak muncul dalam masing-masing Hero dan About, baik preview maupun Home publik, untuk ID dan EN. Test juga memeriksa headline, kontribusi, dan entri Experience. Intro diuji dalam preview dan HTML publik; kode render intro tetap ada.

Screenshot full-page diambil pada 1440 × 1000 dan 390 × 844 untuk Home dan preview dalam kedua bahasa. Inspeksi visual screenshot Home ID dan preview EN pada kedua ukuran menunjukkan Hero dan About terbaca tanpa blok tersebut, dan Experience tetap tampil. Kontennya fixture sintetis; gambar kosong mengikuti fallback yang ada. File disalin ke `.tools/state/home-current-role-removal/` (ignored lokal, dapat hilang jika state dibersihkan):

- Home: `current-role-public-{id,en}-{desktop,mobile}.png`
- Preview: `current-role-preview-{id,en}-{desktop,mobile}.png`

## Pemeriksaan aktual

| Perintah                                     | Hasil                                                                                                                                                 |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                              | Lulus, exit 0.                                                                                                                                        |
| `bun run lint`                               | Lulus, exit 0 pada ulang. Percobaan awal exit 2 karena `test-results` dihapus/dibuat ulang saat Playwright mulai bersamaan.                           |
| `bun run typecheck`                          | Lulus, exit 0.                                                                                                                                        |
| `bun run build`                              | Lulus, exit 0.                                                                                                                                        |
| `bun run test:api tests/api/profile.spec.ts` | Lulus, 7/7, exit 0 pada ulang (1,5 menit). Percobaan pertama 6/7 karena assertion fallback About lama; diperbaiki lalu seluruh file dijalankan ulang. |
| `git diff --check`                           | Lulus, exit 0; file untracked tidak termasuk pemeriksaan Git ini.                                                                                     |

## Status akhir

- Tidak ada blocker dalam scope. Fixture memakai database test dan mekanisme pemulihan state proyek.
- Branch `codex/portfolio-rewrite`; perubahan source dan test belum di-stage. Handoff mandor sudah untracked sebelum pekerjaan ini dan tetap dipertahankan; handoff tukang ini juga untracked.
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment.

## Revisi setelah audit mandor

Mandat revisi: [audit, status belum lulus](./home-current-role-removal-audit.md). Tidak ada perubahan tambahan pada kode aplikasi.

- Duplikasi screenshot diperbaiki dengan satu helper lokal `captureHomeScreenshots`. Helper mempertahankan kombinasi public/preview × ID/EN × desktop/mobile, nama file, `fullPage`, dan reset viewport 1440 × 1000 sebelum assertion berikutnya.
- Assertion fallback About kini menargetkan paragraf kedua secara langsung (`aboutCopy.locator('p').nth(1)`), sehingga paragraf kontribusi tidak bisa membuat tes intro lulus sendirian.
- Pelajaran pencegahan: saat dua elemen berisi fallback sama, uji tiap elemen pada locator terpisah; saat mengulang matriks screenshot, pusatkan mekanisme capture dan reset viewport. Temuan dan sebabnya tercatat di audit di atas.

Pemeriksaan revisi: `bun run check`, `bun run lint`, `bun run typecheck`, `bun run build`, dan `git diff --check` lulus masing-masing exit 0. `bun run test:api tests/api/profile.spec.ts` lulus 7/7, exit 0 (1,5 menit). Lint selesai sebelum Playwright dimulai. Delapan file screenshot bernama sama berhasil dibuat di `test-results/profile-owner-edits-previe-efd55-ile-without-exposing-drafts/`; direktori ini ignored dan akan dibuat ulang pada run berikutnya. Salinan bukti awal tetap di `.tools/state/home-current-role-removal/`.

Status setelah revisi: branch tetap `codex/portfolio-rewrite`; file aplikasi dan tes modified, handoff mandor, audit mandor, dan handoff tukang untracked. Tidak ada blocker. Siap untuk audit ulang; tidak ada commit, push, atau deployment.

# Audit Wave 24 — Tech Stack dan Experience dari CMS

Tanggal: 8 Desember 2026. Baseline `ce5ed89`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti

- **Tech Stack** dari CMS: empat kategori tetap, label ID/EN + item satu per baris (maks 8). Kosong → empat baris Lorem. Admin save/publish; draft tidak bocor. Item ke-9 ditolak dengan field `techStack.0.items`.
- **Experience** dari CMS: daftar terurut; periode/peran/perusahaan/deskripsi ID/EN; tambah/hapus/naik/turun; maks 12. Kosong → tiga entri Lorem. Entri ke-13 ditolak.
- Judul/kicker tetap; periode `text-sm font-medium` ≈14px; layout ID/EN, light/dark, 320–1440 tanpa overflow.
- Screenshot 32 `stack-*` + 32 `experience-*` di `.tools/state/wave-24/`; default stack dan experience CMS diperiksa langsung.
- Schema memberi default untuk JSON lama; tidak ada migrasi DB/route API baru. Enam SVG sumber Andri tetap untracked.

## Gate aktual

| Perintah                               | Hasil aktual                                                   |
| -------------------------------------- | -------------------------------------------------------------- |
| `bun run lint`                         | Lulus, exit 0                                                  |
| `bun run typecheck`                    | Lulus, exit 0                                                  |
| `bun run build`                        | Lulus, exit 0                                                  |
| `bun run test:api` penuh — run 1       | **Lulus 39/39**, exit 0 (2,6 menit)                            |
| `bun run test:api` penuh — run 2       | **Lulus 39/39**, exit 0 (2,6 menit)                            |
| `bun run test:api` penuh — run 3       | **Lulus 39/39**, exit 0 (2,6 menit)                            |
| Tes Home isolated — run 1/2/3          | Lulus 1/1 ×3 (16,1 / 15,4 / 16,1 detik)                        |
| `bunx prettier --check` file perubahan | Lulus, exit 0                                                  |
| `./scripts/rtk git diff --check`       | Lulus, exit 0                                                  |
| `bun run check`                        | Gagal hanya karena `.claude/settings.local.json` tooling lokal |

## Temuan dan penutupan

### [P2] Tes Home projects nondeterministik — ditutup

Audit awal menemukan run suite penuh 38/39 dengan `projectDescription.y = -124` sementara heading bottom `1484`; error context sempat memperlihatkan admin preview/test owner. Tes memakai page fixture bersama dan beberapa `boundingBox()` viewport-relative yang dapat diukur pada scroll/state berbeda.

Revisi (hanya tes, tanpa perubahan fitur):

- Tes sekarang membuat `browser.newContext()`/`newPage()` sendiri dan menutupnya di `finally`.
- `assertIsolatedHome` memastikan URL isolated server, origin benar, bukan `/admin`, dan tidak ada `.profile-preview-region`.
- Semua pengukuran layout dilakukan dalam satu `#work` `evaluate` memakai `getBoundingClientRect` + `window.scrollY` (dokumen-relatif); scroll direset dan dua `requestAnimationFrame` ditunggu.
- Tidak ada retry, timeout dinaikkan, assertion dilemahkan, atau perubahan kode produksi.
- Bukti: 3/3 suite penuh hijau dan 3/3 tes Home isolated hijau. Flake lama tidak muncul lagi.

Tidak ada temuan aktif lain.

## Keputusan

Wave 24 **LULUS.** Mandor dapat men-stage schema/form/messages/public Tech Stack & Experience, tes, handoff, dan audit lalu membuat commit lokal. Enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

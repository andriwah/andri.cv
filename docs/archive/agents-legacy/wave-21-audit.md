# Audit Wave 21 — Footer signature: tahun, nama, dan logo

Tanggal: 7 Desember 2026. Baseline `ccab270`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti visual

- Footer Home sekarang berisi `© {tahun berjalan} {nama}` di kiri dan logo CMS di kanan. Tahun memakai `new Date().getFullYear()`; nama memakai `profile.name` dengan fallback `Andri Wahyudi`; logo memakai komponen yang sama dengan header (Teks/Gambar, varian tema, fallback teks, tautan ke Home).
- Back-to-top dihapus; footer hanya memiliki satu tautan (logo). Tidak ada tagline/menu tambahan.
- Layout desktop kiri-kanan, mobile menumpuk; tidak ada overflow. Screenshot 32 file `footer-*` di `.tools/state/wave-21/`; diperiksa langsung 1440 ID light, 390 EN dark (state kosong), dan 320 EN dark.
- **Header tidak berubah:** 8/8 pasangan screenshot `header-before-*` vs `header-after-*` identik byte-per-byte (`cmp`).
- Live dev: footer merender `© 2026 Andri Wahyudi` dan logo `ANDRI` dari seed profil lokal.
- Scope bersih: hanya `public-logo.tsx` baru, `public-footer.tsx` baru, ekstraksi di `public-navigation.tsx`, footer di `public-profile.tsx`, messages, tes, dan handoff. Tidak ada perubahan schema/CMS/API/CSS/Section lain.

## Standards dan gate

- `PublicLogo` dipindah verbatim; varian `header` mempertahankan markup/kelas lama, varian `footer` memakai ukuran lebih kecil tanpa hook selector global yang bisa membuat tes ambigu. `PublicFooter` memisahkan tanggung jawab footer dari parent.
- Named arrow function, tipe konkret, tanpa `any` manual, tanpa side effect baru. Paritas pesan ID/EN **236/236**; `back_to_top` tidak lagi direferensikan.
- Matriks tes memperluas assertion footer ke dua state dan 32 kombinasi viewport/bahasa/tema, termasuk copyright, nama fallback, href logo, accessible name, jumlah tautan, dan ketiadaan back-to-top. Preview admin ikut diuji.
- Gate aktual mandor:

| Perintah                                 | Hasil aktual                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                           | Lulus, exit 0                                                                   |
| `bun run typecheck`                      | Lulus, exit 0                                                                   |
| `bun run build`                          | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)         | **Lulus 36/36**, exit 0 (2,3 menit)                                             |
| `bunx prettier --check` file yang diubah | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`         | Lulus, exit 0                                                                   |
| Perbandingan header before/after         | **8/8 identik** (`cmp`)                                                         |
| `bun run check`                          | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 21 lulus. |

`bun run check` tidak mencerminkan masalah wave: `.claude/settings.local.json` adalah tooling lokal yang untracked dan diabaikan Git global.

## Saran non-blocking

- Varian `footer` pada `PublicLogo` memakai `whitespace-nowrap` tanpa batas lebar/truncate. Nama/logo saat ini (`ANDRI`, `Andri Wahyudi`, profil tes) muat di 320 px, tetapi `logoText` CMS dapat mencapai 100 karakter dan berpotensi overflow. Saran follow-up: tambahkan `max-w-[min(100%,18rem)] truncate` pada varian footer, seperti perlindungan yang sudah ada di header. Tidak menghalangi Wave 21.

## Keputusan

Wave 21 **LULUS**. Mandor dapat men-stage `public-logo.tsx`, `public-footer.tsx`, ekstraksi navigation, perubahan Home, messages, tes, handoff, dan audit lalu membuat commit lokal. Enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

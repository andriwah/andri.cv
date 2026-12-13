# Wave 21 Tukang Handoff — Footer signature: tahun, nama, dan logo

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `ccab270` · HEAD saat pengerjaan: `d4890ad` (commit dokumen Wave 21 setelah baseline; tidak menyentuh source Wave 21)

## Cakupan

- Footer Home menjadi signature: `© {tahun berjalan} {nama}` di kiri dan logo CMS di kanan.
- Nama memakai `profile.name`; fallback `Andri Wahyudi` saat profil kosong. Tahun dari `new Date().getFullYear()`.
- Back-to-top dihapus; tidak ada tagline/menu/wording tambahan.
- `PublicLogo` diekstrak ke file sendiri dengan varian `header`/`footer`; header tidak berubah visual.
- Footer halaman proyek/Jurnal, schema/CMS/API, CSS global, dan Section lain tidak disentuh.

## Perubahan

| File                                                   | Perubahan dan alasan                                                                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/modules/profile/components/public-logo.tsx`       | Baru: `PublicLogo` dengan varian `header` (markup/kelas lama) dan `footer` (teks lebih kecil, gambar `max-h-8 max-w-28`, `data-testid="footer-logo"`). |
| `src/modules/profile/components/public-footer.tsx`     | Baru: `PublicFooter` dengan copyright dinamis, fallback nama, dan logo footer; tanpa back-to-top.                                                      |
| `src/modules/profile/components/public-navigation.tsx` | Hapus definisi lokal `PublicLogo`; impor dari file baru. Tidak ada perubahan markup/perilaku header lain.                                              |
| `src/modules/profile/components/public-profile.tsx`    | Ganti footer inline dengan `<PublicFooter ... />`; impor komponen.                                                                                     |
| `messages/id.json` & `messages/en.json`                | Tambah `footer_copyright` dan `footer_name_fallback`; hapus `back_to_top` (tidak ada referensi tersisa).                                               |
| `tests/api/profile.spec.ts`                            | Assertion footer pada matriks dua state dan preview; screenshot footer 32 file; nama tes diperluas.                                                    |
| `docs/agents/wave-21-tukang-handoff.md`                | Laporan serah terima ini.                                                                                                                              |

`src/paraglide/` dikompilasi ulang oleh `bun run typecheck` tetapi generated dan diabaikan Git; tidak ada edit manual. Paritas pesan ID/EN **236/236**.

## Bukti kriteria

| Kriteria                                        | Bukti yang dapat diperiksa                                                                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Footer tampil di kedua state                    | `public-footer` di-assert terlihat pada 32 kombinasi (dua state × ID/EN × light/dark × 1440/768/390/320).                          |
| Copyright tahun + nama                          | Teks `© {tahun sekarang} {nama}` di-assert; nama profil sintetis saat terbit dan `Andri Wahyudi` saat kosong.                      |
| Logo menaut ke Home dan punya accessible name   | `footer-logo` di-assert `href="/{locale}"`; accessible name `Sample Profile Owner` (terbit) dan `ANDRI` (kosong/fallback logo).    |
| Hanya satu tautan, tanpa back-to-top            | Footer di-assert memiliki tepat 1 link dan 0 tautan `href="#main-content"`.                                                        |
| Preview                                         | Tes preview meng-assert footer terlihat, copyright, dan href logo `/id` lalu `/en`.                                                |
| Header tidak berubah visual                     | Perbandingan piksel elemen `.editorial-header` sebelum (`ccab270`) vs sesudah: **8/8 identik** pada 1440/390 × ID/EN × light/dark. |
| Responsif tanpa overflow                        | Matriks tetap meng-assert `scrollWidth <= innerWidth`; footer 320 px diperiksa visual dan menumpuk rapi.                           |
| Section lain/Contact/Tech Stack/Experience utuh | Seluruh assertion Wave 19–20 tetap lulus; tidak ada perubahan Section lain.                                                        |

## Pemeriksaan

| Perintah                                      | Hasil aktual                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `bun run lint`                                | LULUS · exit 0                                                                |
| `bun run typecheck`                           | LULUS · exit 0 (Paraglide dikompilasi ulang)                                  |
| `bun run build`                               | LULUS · exit 0                                                                |
| `bun run test:api` (suite penuh)              | **LULUS 36/36** · exit 0 · 2,3 menit                                          |
| `bunx prettier --check` pada file yang diubah | LULUS · exit 0 (7 file)                                                       |
| `./scripts/rtk git diff --check`              | LULUS · exit 0                                                                |
| `bun run check`                               | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore. |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan teknis

- Varian `footer` memakai kelas utilitas saja; hook `editorial-wordmark`, `editorial-logo-light`, `editorial-logo-dark`, dan `editorial-logo-dark-fallback` tetap **hanya pada varian header**. Versi pertama ikut memakainya di footer dan membuat selector global di tes Wave 10/11 menjadi ambigu (strict mode); setelah dipisah, seluruh suite lulus dan header tetap identik.
- Footer memakai `sm:flex-row` dengan `flex-col` default, sehingga mobile menumpuk dan desktop kiri-kanan tanpa menambah border baru (menghindari garis ganda dengan band Contact).
- Perbandingan header memakai build produksi dari worktree detached `ccab270` dan worktree Wave 21 di dua port terpisah, dengan database development yang sama dan tanpa operasi tulis.

## Screenshot

- `.tools/state/wave-21/footer-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- Diperiksa langsung: `footer-published-id-light-1440.png` (kiri-kanan), `footer-empty-en-dark-390.png` (menumpuk), `footer-published-en-dark-320.png` (tanpa overflow).
- Header: `.tools/state/wave-21/header-{before,after}-{id,en}-{light,dark}-{1440,390}.png` (16 file); perbandingan piksel 8/8 identik.

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 21.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite`; `M messages/en.json`, `M messages/id.json`, `M src/modules/profile/components/public-navigation.tsx`, `M src/modules/profile/components/public-profile.tsx`, `M tests/api/profile.spec.ts`; `?? docs/agents/wave-21-tukang-handoff.md`; `?? src/modules/profile/components/public-footer.tsx`; `?? src/modules/profile/components/public-logo.tsx`; plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 21.

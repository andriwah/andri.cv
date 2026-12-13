# Wave 20 Tukang Handoff — Contact CTA terpusat (Section 05)

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `5413911` · HEAD saat pengerjaan: `7a1b422` (commit dokumen Wave 20 setelah baseline; tidak menyentuh source Wave 20)

## Cakupan

- Contact Section `05` diganti menjadi CTA terpusat: kicker `05`, judul dua span, subcopy, dan tombol pil Email/GitHub/LinkedIn/CV.
- Copy ID/EN memakai teks final yang dikunci; tipografi `font-editorial-heavy` tanpa serif italic.
- Tombol hanya dirender untuk data yang tersedia; email `mailto:`, GitHub/LinkedIn `target="_blank" rel="noreferrer"`, CV memakai URL preview/publik sesuai `isPreview`.
- Section tetap tidak dirender jika tidak ada email, GitHub, LinkedIn, maupun CV.
- Tidak ada perubahan schema/CMS/API, CSS global, header, footer, atau Section lain.

## Perubahan

| File                                                        | Perubahan dan alasan                                                                                                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/profile/components/public-profile-contact.tsx` | Section terpusat dengan band `border-y bg-editorial-paper-raised`, kicker `05`, judul dua span, subcopy adaptif, dan tombol pil dengan ikon Mail/Download/SVG. |
| `messages/id.json`                                          | Tambah enam key copy Contact; hapus `contact_heading` dan `send_email` setelah grep memastikan tidak dipakai lagi.                                             |
| `messages/en.json`                                          | Sama untuk bahasa Inggris.                                                                                                                                     |
| `tests/api/profile.spec.ts`                                 | Assertion Contact di matriks dua state, preview ID/EN, CV upload+publish+cleanup, tautan/href, subcopy link-only, dan screenshot Contact.                      |
| `docs/agents/wave-20-tukang-handoff.md`                     | Laporan serah terima ini.                                                                                                                                      |

`src/paraglide/` dikompilasi ulang oleh `bun run typecheck` tetapi generated dan diabaikan Git; tidak ada edit manual. Paritas pesan ID/EN **235/235**.

## Catatan perubahan di luar scope

Andri mengonfirmasi bahwa perubahan `src/modules/profile/components/public-navigation.tsx` (wording/buka-tutup menu) adalah **edit manual lokalnya**, bukan bagian Wave 20. File itu tidak termasuk commit Wave 20 dan tidak perlu diperbaiki dalam wave ini.

## Bukti kriteria

| Kriteria                               | Bukti yang dapat diperiksa                                                                                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Section Contact tampil di state terbit | Matriks 32 kombinasi (dua state × ID/EN × light/dark × 1440/768/390/320) meng-assert `#contact` berjumlah 1 saat terbit dan 0 saat kosong.                          |
| Kicker hanya `05`                      | `contact-kicker` di-assert `toHaveText('05')` dan tidak memuat `CONTACT`/`KONTAK`.                                                                                  |
| Judul dua span, tipografi seragam      | `#contact-title span` berjumlah 2, teks ID/EN persis, keduanya kelas `block`, `font-style: normal`, `font-weight: 850`.                                             |
| Subcopy email sesuai bahasa            | Teks `Email adalah cara tercepat...` / `Email is the quickest way...` di-assert pada state terbit.                                                                  |
| Subcopy tanpa email tetapi ada tautan  | Tes terpisah mempublikasikan profil tanpa email; `#contact` tampil dengan copy `Hubungi saya lewat tautan di bawah.`, tanpa tombol Email, dengan GitHub/LinkedIn.   |
| Email/GitHub/LinkedIn href             | Email `mailto:`, GitHub/LinkedIn href CMS, keduanya `target="_blank"` dan `rel="noreferrer"`.                                                                       |
| CV opsional                            | Matriks mengunggah PDF sintetis, mem-publish profil dengan `cvMediaId`, meng-assert tombol `Unduh CV`/`Download CV` ke `/api/media/<id>`, lalu menghapus media itu. |
| Preview                                | Tes preview admin meng-assert kicker `05`, judul ID lalu EN, dan tautan `Email saya`/`Email me` ke `mailto:`.                                                       |
| Sparse contact tidak merender section  | Profil dengan email/GitHub/LinkedIn kosong dan tanpa CV di-assert memiliki `#contact` = 0.                                                                          |
| Tanpa overflow/Tanpa Education         | `scrollWidth <= innerWidth` dan `main` tanpa `Example University` di seluruh kombinasi; 320 px diperiksa visual.                                                    |

## Pemeriksaan

| Perintah                                      | Hasil aktual                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `bun run lint`                                | LULUS · exit 0                                                                |
| `bun run typecheck`                           | LULUS · exit 0 (Paraglide dikompilasi ulang)                                  |
| `bun run build`                               | LULUS · exit 0                                                                |
| `bun run test:api` (suite penuh)              | **LULUS 36/36** · exit 0 · 2,4 menit                                          |
| Matriks stack/experience/contact              | LULUS · 36,4 detik (bagian dari suite penuh)                                  |
| `bunx prettier --check` pada file yang diubah | LULUS · exit 0 (5 file)                                                       |
| `./scripts/rtk git diff --check`              | LULUS · exit 0                                                                |
| `bun run check`                               | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore. |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan teknis

- Tombol memakai dua konstanta kelas (primer/sekunder) agar gaya pil konsisten; ikon brand GitHub/LinkedIn inline `fill="currentColor"` dan `aria-hidden`, sedangkan Email/CV memakai `Mail`/`Download` dari `lucide-react`.
- Subcopy memilih varian berdasarkan ada/tidaknya email, sehingga tidak menyebut tombol Email saat tombol itu tidak dirender.
- CV diuji dengan upload PDF sintetis ke DB test dan dihapus kembali setelah fixture memulihkan draft/publikasi, sehingga suite tidak bergantung pada sisa data media.
- Copy lama `contact_heading`/`send_email` dihapus setelah grep memastikan hanya komponen Contact lama yang memakainya; key header dan admin tidak diubah.

## Screenshot

- `.tools/state/wave-20/contact-published-{id,en}-{light,dark}-{1440,768,390,320}.png` (16 file).
- Diperiksa langsung: `contact-published-id-light-1440.png` (judul, subcopy, empat tombol dalam satu baris), `contact-published-en-dark-390.png` (dua baris tombol), dan `contact-published-id-light-320.png` (2×2 tombol tanpa overflow).

## Status akhir

- Hal yang masih terbuka: perubahan `public-navigation.tsx` di luar scope, seperti dicatat di atas.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite`; `M messages/en.json`, `M messages/id.json`, `M src/modules/profile/components/public-profile-contact.tsx`, `M tests/api/profile.spec.ts`; `M src/modules/profile/components/public-navigation.tsx` (perubahan di luar scope, tidak disentuh); `?? docs/agents/wave-20-tukang-handoff.md`; plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 20.

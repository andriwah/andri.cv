# Wave 19 Tukang Handoff — Slicing Section 04 Experience

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `42b1ef0` · HEAD saat pengerjaan: `28ab32c` (dua commit dokumen Wave 19 setelah baseline; tidak menyentuh source)

## Cakupan

- Section `04` Experience ditambahkan di Home dengan urutan `03` Tech Stack → `04` Experience → `05` Contact.
- Kicker Experience hanya nomor `04`; tidak ada kata `EXPERIENCE`/`PENGALAMAN` atau titik pemisah.
- Judul satu pesan utuh dengan `font-editorial-heavy`, tanpa span atau serif italic.
- Tiga baris placeholder bertipe jelas sementara; Contact bergeser menjadi `05`.
- Slicing visual/responsif saja: tidak ada perubahan schema, migrasi, API, form admin, atau CMS Experience.
- Experience selalu dirender, termasuk profil kosong, terbit, dan preview.

## Perubahan

| File                                                           | Perubahan dan alasan                                                                                                   |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `src/modules/profile/components/public-experience-section.tsx` | Baru: `ExperienceSection` dengan `section#experience`, kicker `04`, judul `m.experience_title`, dan `<ol>` tiga baris. |
| `src/modules/profile/components/public-profile.tsx`            | Impor dan render `ExperienceSection` tepat setelah Tech Stack, sebelum Contact.                                        |
| `src/modules/profile/components/public-profile-contact.tsx`    | Kicker `04` diubah menjadi `05`; markup lain tidak berubah.                                                            |
| `messages/id.json`                                             | Tambah `experience_title`: `Jejak kerja.`                                                                              |
| `messages/en.json`                                             | Tambah `experience_title`: `A record of the work.`                                                                     |
| `tests/api/profile.spec.ts`                                    | Matriks Section `03` diperluas ke Section `04`; assertion preview dan Contact `05` ditambahkan.                        |
| `docs/agents/wave-19-tukang-handoff.md`                        | Laporan serah terima ini.                                                                                              |

`src/paraglide/` dikompilasi ulang oleh `bun run typecheck` tetapi generated dan diabaikan Git; tidak ada edit manual.

## Bukti kriteria

| Kriteria                                 | Bukti yang dapat diperiksa                                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Kicker Experience hanya `04`             | `experience-kicker` di-assert `toHaveText('04')` dan `not.toContainText(/EXPERIENCE\|PENGALAMAN/)` pada 32 kombinasi kedua state.        |
| Judul satu tipografi, copy sesuai bahasa | `#experience-title` di-assert `toHaveText` persis; `span` berjumlah 0; `font-style` normal; `font-weight` 850.                           |
| Tiga baris placeholder                   | `ol > li` berjumlah 3; periode, peran, perusahaan, dan dua baris Lorem per baris di-assert sesuai bahasa.                                |
| Contact menjadi `05`                     | Saat terbit, `#contact .editorial-section-label > span` tepat `05`; saat kosong `#contact` berjumlah 0.                                  |
| Experience tampil di preview             | Tes preview admin meng-assert `#experience` terlihat dan kicker `experience-kicker` tepat `04`.                                          |
| Responsif tanpa overflow                 | Matriks `1440/768/390/320` × ID/EN × light/dark; `scrollWidth <= innerWidth` di setiap kombinasi.                                        |
| Tanpa Education dan state dipulihkan     | `main` tidak memuat `Example University`; `withPreservedProfileState` memulihkan draft/publikasi dan diverifikasi fixture.               |
| Copy placeholder jelas sementara         | Baris memakai `Peran Contoh · Perusahaan Contoh` dan Lorem ipsum; tidak ada nama klien/perusahaan nyata atau data dari gambar referensi. |

## Pemeriksaan

| Perintah                                                                    | Hasil aktual                                                                  |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `bun run lint`                                                              | LULUS · exit 0                                                                |
| `bun run typecheck`                                                         | LULUS · exit 0 (Paraglide dikompilasi ulang)                                  |
| `bun run build`                                                             | LULUS · exit 0                                                                |
| `bun run test:api` (suite penuh)                                            | **LULUS 35/35** · exit 0 · 2,3 menit                                          |
| `bun run test:api tests/api/profile.spec.ts -g "home stack and experience"` | LULUS 1/1 · 36,0 detik                                                        |
| `bunx prettier --check` pada file yang diubah                               | LULUS · exit 0 (7 file)                                                       |
| `./scripts/rtk git diff --check`                                            | LULUS · exit 0                                                                |
| `bun run check`                                                             | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore. |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan teknis

- Placeholder baris di-hardcode per locale di komponen (seperti item Lorem Tech Stack), sehingga tidak menambah key Paraglide selain `experience_title`.
- `<ol>`/`<li>` dipakai untuk mempertahankan semantik daftar; periode berada di kolom kiri desktop sebagai `<p>` kecil `tabular-nums`, peran/perusahaan memakai `h3` dengan perusahaan pada span muted.
- Section dirender tanpa syarat di `PublicHome`, sehingga otomatis ikut tampil pada state kosong, terbit, dan preview.
- Screenshot dipisah per section (`stack-*` dan `experience-*`) agar bukti masing-masing mudah diaudit.

## Screenshot

- `.tools/state/wave-19/stack-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- `.tools/state/wave-19/experience-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- Diperiksa langsung: `experience-empty-id-light-1440.png` (dua kolom desktop, tiga baris) dan `experience-published-en-dark-390.png` (satu kolom mobile, tiga baris).

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 19.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 5]`; `M messages/en.json`, `M messages/id.json`, `M src/modules/profile/components/public-profile-contact.tsx`, `M src/modules/profile/components/public-profile.tsx`, `M tests/api/profile.spec.ts`; `?? docs/agents/wave-19-tukang-handoff.md`; `?? src/modules/profile/components/public-experience-section.tsx`; plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 19.

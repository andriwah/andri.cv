# Wave 18 Tukang Handoff — Pisahkan komponen anak dari `public-profile.tsx`

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `da8cbe1` (Wave 17 lulus audit dan sudah di-commit) · Mandat sumber: [wave-18-handoff.md](./wave-18-handoff.md)

## Cakupan

- Memecah `src/modules/profile/components/public-profile.tsx` menjadi `PublicHome` plus empat komponen anak di file masing-masing.
- Pemindahan verbatim: props, markup, className, urutan JSX, `data-testid`, dan teks tidak berubah.
- Komponen proyek dipindah ke modul `projects`; komponen profil tetap di modul `profile`.
- Tidak ada perubahan tes, schema/CMS/API, CSS, Section lain, atau enam file `.svg` untracked.
- Penyimpangan kecil dari redaksi handoff: `public-profile.tsx` mengimpor **tiga** komponen anak (`TechStackSection`, `ProfileContact`, `ProjectSection`), bukan empat, karena `HomeProjectCardView` hanya dipakai oleh `ProjectSection` dan diimpor di file itu. Mengimpor kartu di `public-profile.tsx` akan menjadi impor tak terpakai.

## Perubahan

| File                                                           | Perubahan dan alasan                                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `src/modules/profile/components/public-profile.tsx`            | Hanya menyisakan `PublicHome`; empat blok komponen dihapus dan diganti impor.               |
| `src/modules/profile/components/public-tech-stack-section.tsx` | Baru: `TechStackSection` + tipe privat `TechStackRow`, dipindah verbatim.                   |
| `src/modules/profile/components/public-profile-contact.tsx`    | Baru: `ProfileContact`, dipindah verbatim.                                                  |
| `src/modules/projects/components/home-project-card.tsx`        | Baru: `HomeProjectCardView`, dipindah verbatim ke modul projects.                           |
| `src/modules/projects/components/home-projects-section.tsx`    | Baru: `ProjectSection`, dipindah verbatim; mengimpor `HomeProjectCardView` dari file kartu. |
| `docs/agents/wave-18-tukang-handoff.md`                        | Laporan serah terima ini.                                                                   |

`src/paraglide/` dikompilasi ulang oleh `bun run typecheck` tetapi generated dan diabaikan Git; tidak ada edit manual.

## Bukti pemindahan verbatim

Perbandingan otomatis dilakukan antara blok komponen di `git show da8cbe1:src/modules/profile/components/public-profile.tsx` dan isi file baru, dengan normalisasi hanya pada kata kunci `export`:

| Blok                                | Hasil |
| ----------------------------------- | ----- |
| `TechStackRow` + `TechStackSection` | PASS  |
| `ProfileContact`                    | PASS  |
| `HomeProjectCardView`               | PASS  |
| `ProjectSection`                    | PASS  |
| `PublicHome`                        | PASS  |

Tidak ada perubahan pada `tests/`, `messages/`, schema, CMS/API, CSS, atau Section lain; `git status` hanya menampilkan `public-profile.tsx` yang berubah dan empat file komponen baru.

### Screenshot sebelum/sesudah

- **Sebelum:** worktree detached di `da8cbe1`, `bun run build`, lalu `vite preview` pada port terpisah dengan `SITE_ORIGIN` yang sesuai.
- **Sesudah:** worktree Wave 18, `bun run build`, lalu `vite preview` pada port terpisah.
- Kedua sisi memakai database development yang sama secara read-only. Screenshot diambil pada `1440` dan `390` px, `id`/`en`, `light`/`dark`, setelah hidrasi, font, dan gambar lazy selesai dimuat.
- Perbandingan piksel mentah dengan `sharp`: **8/8 identik**, tanpa perbedaan dimensi.

| Variant         | Dimensi   | Hasil   |
| --------------- | --------- | ------- |
| `id-light-1440` | 1440×3475 | Identik |
| `id-light-390`  | 390×4087  | Identik |
| `id-dark-1440`  | 1440×3475 | Identik |
| `id-dark-390`   | 390×4087  | Identik |
| `en-light-1440` | 1440×3475 | Identik |
| `en-light-390`  | 390×4087  | Identik |
| `en-dark-1440`  | 1440×3475 | Identik |
| `en-dark-390`   | 390×4087  | Identik |

## Bukti kriteria

| Kriteria                                                  | Bukti yang dapat diperiksa                                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `public-profile.tsx` hanya mendefinisikan `PublicHome`    | Satu `export const PublicHome`; empat blok komponen lain tidak ada di file.                                         |
| Setiap file baru mendefinisikan tepat satu komponen       | `TechStackSection`, `ProfileContact`, `HomeProjectCardView`, dan `ProjectSection` masing-masing diekspor satu kali. |
| Tipe privat tetap privat                                  | `TechStackRow` hanya didefinisikan di `public-tech-stack-section.tsx` dan tidak diekspor.                           |
| Tidak ada perubahan DOM/teks/class/urutan/`data-testid`   | Perbandingan verbatim PASS dan 8/8 screenshot identik piksel.                                                       |
| Tidak ada impor melingkar/impor tak terpakai/`any` manual | `bun run lint` dan `bun run typecheck` lulus exit 0.                                                                |
| `PublicIdentityMap`/`PublicNavigation` tidak dipindah     | Kedua file tetap di lokasi semula dan diimpor seperti sebelumnya.                                                   |

## Pemeriksaan

| Perintah                                      | Hasil aktual                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `bun run lint`                                | LULUS · exit 0                                                                |
| `bun run typecheck`                           | LULUS · exit 0                                                                |
| `bun run build`                               | LULUS · exit 0                                                                |
| `bun run test:api` (suite penuh)              | **LULUS 35/35** · exit 0 · 2,1 menit                                          |
| `bunx prettier --check` pada file yang diubah | LULUS · exit 0 (6 file)                                                       |
| `./scripts/rtk git diff --check`              | LULUS · exit 0                                                                |
| `bun run check`                               | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore. |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan teknis

- Pemindahan dilakukan dengan menyalin blok komponen apa adanya, lalu menambahkan hanya impor yang dibutuhkan di tiap file. Tidak ada penulisan ulang markup.
- `HomeProjectCardView` diimpor oleh `home-projects-section.tsx` karena satu-satunya pemakaiannya ada di sana; `public-profile.tsx` tidak perlu mengimpor kartu secara langsung.
- Screenshot pembanding dibuat dari build produksi yang dilayani `vite preview` di dua port terpisah, dengan database development yang sama dan tanpa operasi tulis.

## Screenshot

- `.tools/state/wave-18/before-{id,en}-{light,dark}-{1440,390}.png` (8 file).
- `.tools/state/wave-18/after-{id,en}-{light,dark}-{1440,390}.png` (8 file).
- Skrip pembanding tersimpan di `.tools/state/wave-18/capture.ts` dan `.tools/state/wave-18/compare.ts` (diabaikan Git).

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 18.
- Branch: `codex/portfolio-rewrite` (ahead 1 dari origin; commit Wave 17 `da8cbe1` belum di-push).
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 1]`; `M src/modules/profile/components/public-profile.tsx`; `?? docs/agents/wave-18-tukang-handoff.md`; `?? src/modules/profile/components/public-profile-contact.tsx`; `?? src/modules/profile/components/public-tech-stack-section.tsx`; `?? src/modules/projects/components/home-project-card.tsx`; `?? src/modules/projects/components/home-projects-section.tsx`; plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 18.

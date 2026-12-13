# Audit Wave 22 — CMS Hero, logo, peta, About, dan pembersihan profil

Tanggal: 7 Desember 2026. Baseline `aef53a5`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti

- **Logo header/footer** memakai CMS; fallback teks `Lorem Ipsum`, termasuk mode Gambar tanpa media. Footer tetap memakai `PublicLogo` yang sama.
- **Hero** memakai CMS: `homeDisplayTitle`, `headline`, `intro`, `publicIdentity`, `publicCountry`, `countryFlagCode`; field kosong memakai Lorem singkat/paragraf dan flag `ID`. Custom title/logo sudah tercakup tes Wave 10; hero images dan alt tercakup Wave 12.
- **Peta** memakai `home_map_media_id` (kind `home_image`) dengan default `/indonesia-map.svg`; tes membuktikan default, media terbit, isolasi draft, dan preview admin.
- **Dua gambar hero** memakai media CMS; tanpa media/gagal tampil `NoImagePlaceholder` wireframe; tidak ada referensi dummy WebP.
- **About** berjudul `Tentang Saya`/`About Me`; lead/role/period/intro memakai CMS atau fallback Lorem; tidak ada education/stack/fullStackSince.
- **Migrasi** `0013_big_phalanx.sql` menambah kolom/FK peta dan strip tiga key lama dari JSON. Diverifikasi pada `andri_test` dan `andri_dev`; `db:generate` melaporkan tidak ada perubahan schema.
- **Dummy hero** `dummy-image-grid-4.webp` dan `-8.webp` dihapus; `indonesia-map.svg` tetap; `home-project-*.webp` sengaja ditunda ke Wave 23. Enam SVG sumber Andri tetap untracked.
- 16 screenshot per area (`header`, `map`, `hero-images`, `about`) plus 16 `hero` di `.tools/state/wave-22/`; hero kosong, peta default, peta terbit, dan About dark 390 diperiksa langsung.

## Standards dan gate

- Known arrow function, tipe konkret, tanpa `any` manual. Media peta dibawa konsisten pada schema save/publish/read/preview, delete restrict, public media access, dan fixture test.
- Tes admin tidak lagi merender/mengisi education/stack/fullStackSince; fixture dan assertion lama diperbarui. Matriks tetap memeriksa fallback, no-image, map, About, Contact, Tech Stack, Experience, footer, overflow, dan isolasi draft.
- Gate aktual mandor:

| Perintah                               | Hasil aktual                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                         | Lulus, exit 0                                                                   |
| `bun run typecheck`                    | Lulus, exit 0                                                                   |
| `bun run build`                        | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)       | **Lulus 37/37**, exit 0 (2,5 menit)                                             |
| `bun run db:migrate:test`              | Lulus, exit 0                                                                   |
| `bun run db:migrate` (dev)             | Lulus, exit 0 (dijalankan mandor; kolom peta ada, key lama bersih)              |
| `bun run db:generate`                  | Lulus · no schema changes                                                       |
| `bunx prettier --check` file perubahan | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`       | Lulus, exit 0                                                                   |
| `bun run check`                        | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 22 lulus. |

`bun run check` tidak mencerminkan masalah wave: `.claude/settings.local.json` adalah tooling lokal yang untracked dan diabaikan Git global.

## Saran non-blocking

- `src/styles.css` masih memiliki token lama `--spacing-editorial-education-gap: 0.35rem;` tanpa pemakaian. Hapus pada wave cleanup (Wave 26) agar pembersihan education benar-benar tuntas. Tidak memengaruhi perilaku/tampilan.
- Empty-state hero sekarang menampilkan `Jabatan saat ini: Lorem Ipsum` dan `Bekerja di Lorem Ipsum · Lorem Ipsum`; ini sesuai fallback yang diminta, tetapi bisa dirapikan pada audit copy Wave 26.

## Keputusan

Wave 22 **LULUS.** Mandor dapat men-stage source, messages, migrasi + snapshot/journal, penghapusan dua dummy WebP, tes, handoff, dan audit lalu membuat commit lokal. Enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

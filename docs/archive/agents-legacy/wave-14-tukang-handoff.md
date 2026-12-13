# Handoff tukang — revisi audit Wave 14

Tanggal: 6 Desember 2026 · Branch: `codex/portfolio-rewrite` · HEAD: `b726e17` (belum di-commit)

Mandat: [handoff Wave 14](wave-14-handoff.md), [audit Wave 14](wave-14-audit.md), dan standar di [coding-standards.md](coding-standards.md). Revisi posisi aksi, empty state, serta sinkronisasi halaman pada tes pengurutan sudah diterapkan; siap untuk audit ulang mandor.

## Cakupan

- Memindahkan kontrol Website/GitHub ke tepi kanan area caption pada tiap kartu; judul dan deskripsi tetap rata kiri serta bertingkat.
- Mengganti assertion empty state lama di tes profil dengan bukti empat placeholder, tanpa link detail dummy, CTA aktif ke daftar proyek, dan profil terbit yang tetap tampil.
- Merapikan fixture dan assertion berulang di tes Home/proyek tanpa menghapus kontrak penting.
- Menstabilkan seluruh penggunaan `readPageSlugs` dengan menunggu URL, locale dokumen, serta jumlah anchor proyek yang sudah dirender sebelum membaca DOM.
- Menargetkan assertion preview profil ke intro hero agar tetap membuktikan draft tampil tanpa locator ambigu.
- Wave 15 belum dikerjakan. Untuk meluluskan pemeriksaan format repo, hanya tabel Markdown pada `wave-15-tailwind-handoff.md` yang dirapikan oleh Prettier; isi rencana tidak diubah.

## Perubahan

| File                                                | Perubahan dan alasan                                                                                                                                                                                        |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/profile/components/public-profile.tsx` | Menambah `justify-end` pada baris aksi setiap kartu. Tombol tetap `disabled`, bertipe `button`, tanpa `href` atau aksi. Caption tetap di kiri.                                                              |
| `tests/api/profile.spec.ts`                         | Mempertahankan assertion empty state Wave 14 dan menargetkan assertion preview ke `.profile-preview-region .editorial-hero .editorial-intro`, supaya marker tetap diverifikasi tanpa strict-mode ambiguity. |
| `tests/api/project-order-delete.spec.ts`            | Menambah pemeriksaan geometri tepi kanan dan sinkronisasi semantik di semua penggunaan `readPageSlugs`. Assertion urutan tetap exact. Fixture memakai aset/media uji sekali per server scratch.             |
| `.agents/skills/coder-tukang/LESSONS.md`            | Menambahkan pencegahan untuk membaca DOM sesudah navigasi hanya setelah URL, locale, dan marker rute terkonfirmasi.                                                                                         |
| `docs/agents/wave-14-audit.md`                      | Perapian tabel Markdown saja agar pemeriksaan format lulus; isi audit tidak diubah.                                                                                                                         |
| `docs/agents/wave-14-tukang-handoff.md`             | Memperbarui handoff dengan bukti, hasil gate, screenshot terbaru, dan status aktual.                                                                                                                        |
| `docs/agents/wave-15-tailwind-handoff.md`           | Perapian format tabel Markdown saja. Tidak ada perubahan isi atau implementasi Wave 15.                                                                                                                     |

Perubahan Wave 14 sebelumnya pada `public-profile.tsx`, proyek, pesan i18n, CSS, fixture, lesson, dan aset tetap dipertahankan. Tidak ada fakta personal, kontrak publikasi, perilaku draft, atau data CMS yang diubah dalam revisi ini.

## Bukti kriteria dan temuan audit

| Kriteria/temuan                                 | Bukti                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kontrol rata kanan dan caption tetap kiri       | `assertHomeCardActionAlignment` di `tests/api/project-order-delete.spec.ts` memeriksa tepi kanan tombol GitHub sama dengan batas konten aksi dan caption, inset 16 px desktop/12 px mobile, serta tepi kiri judul/deskripsi sama dengan caption. Dijalankan pada keempat kartu di 1440 dan 390 px untuk ID/EN serta terang/gelap.                       |
| Kontrol tidak mengarah ke URL palsu             | Assertion helper memeriksa label Website/GitHub, `disabled`, `type="button"`, dan tidak ada atribut `href`. Suite tetap memverifikasi kartu CMS tertaut ke detail yang valid.                                                                                                                                                                           |
| Empty state setelah profil dipublikasikan       | `tests/api/profile.spec.ts` memastikan `GET /api/projects/id` mengembalikan `[]`, empat placeholder berjudul 01–04 tampil, tidak ada anchor detail pada kartu, nama profil terlihat, dan CTA membuka `/id/projects` dengan heading Proyek. Tes tetap menjalankan alur draft, publish, locale, validasi, preview, dan pendidikan parsial.                |
| Fixture/test dirapikan tanpa melemahkan kontrak | Media cover sintetis dan file upload dibuat sekali di database/upload scratch yang terisolasi lalu dipakai ulang untuk fixture 0/1/2/3/5 proyek. Assertion batas empat kartu, prioritas featured, cover terbit, media draft 404, bilingual, detail, CTA, tema, overflow, dan kontrol disabled dipertahankan.                                            |
| Sinkronisasi navigasi sebelum pembacaan anchor  | `readPageSlugs` menunggu URL yang diharapkan, `html[lang]`, empat link bertanda di `main`, dan link pertama terlihat sebelum `evaluateAll`. Keenam pemanggil Home/daftar proyek memakai helper ini; semua tetap membandingkan urutan slug lengkap dengan array yang diharapkan. Tidak ada `sleep`, timeout tetap, retry, atau catch yang menelan error. |
| Locator preview profil tetap spesifik           | Suite penuh pertama setelah perubahan order menemukan marker pada intro hero dan copy About, sehingga `getByText` global ambigu. Tes kini memeriksa konten dan visibilitas di `.profile-preview-region .editorial-hero .editorial-intro`; tes profil terisolasi lulus.                                                                                  |
| Screenshot                                      | Tes Playwright menulis ulang matriks kosong pada `.tools/state/wave-14/after-controls-right/`. Lihat matriks di bawah; folder diabaikan Git.                                                                                                                                                                                                            |

## Pemeriksaan

### Diagnosis dan stabilitas

- Mandor melaporkan suite 33/34 dengan `Execution context was destroyed` dari `evaluateAll` sesudah `page.goto`; tes order saat itu lulus bila dijalankan sendiri.
- Sebelum perubahan helper, saya menjalankan tes order dengan `--repeat-each=5` (5/5 lulus) dan suite penuh (34/34 lulus). Kegagalan intermittent mandor tidak terulang di baseline lokal.
- Gap sumbernya terlihat di helper: `readPageSlugs` langsung memanggil `evaluateAll`; `page.goto` dan assertion bahasa saja tidak membuktikan navigasi final serta hasil proyek bertanda selesai dirender. Jika dokumen berganti saat evaluasi, execution context dihancurkan.
- Setelah perbaikan semantik, tes order `--repeat-each=5` lulus 5/5. Tes order lulus pada suite penuh pertama pascaperbaikan, tetapi suite itu menemukan locator profil global ambigu; locator dipersempit ke intro hero preview dengan assertion teks dan visibilitas tetap. Tes profil terisolasi lalu lulus, dan suite penuh terakhir lulus 34/34.

### Gate akhir

- `./scripts/rtk bypass bun run check` — LULUS · exit 0.
- `./scripts/rtk bypass bun run lint` — LULUS · exit 0.
- `./scripts/rtk bypass bun run typecheck` — LULUS · exit 0 · Paraglide dan TypeScript.
- `./scripts/rtk bypass bun run build` — LULUS · exit 0 · client dan SSR.
- `./scripts/rtk bypass bun run test:api tests/api/project-order-delete.spec.ts --grep 'owner stages and applies a stable bilingual order without exposing featured drafts' --repeat-each=5` — LULUS · exit 0 · 5/5 sesudah perbaikan.
- `./scripts/rtk bypass bun run test:api tests/api/profile.spec.ts --grep 'owner edits, previews, and publishes a bilingual profile without exposing drafts'` — LULUS · exit 0 · 1/1 sesudah locator preview diperjelas.
- `./scripts/rtk bypass bun run test:api` — LULUS · exit 0 · suite penuh 34/34, 1,7 menit.
- `./scripts/rtk git diff --check` — LULUS · exit 0.

`bun run check` sempat gagal hanya pada alignment tabel di dokumen audit Wave 14 dan handoff Wave 15. Prettier merapikan tabel saja; isi kedua dokumen tidak berubah. Playwright memakai `DATABASE_URL_TEST`; tidak ada credential dicatat.

Playwright memakai `DATABASE_URL_TEST`; tes Home Wave 14 membuat dan menghapus database serta upload scratch sendiri. Tidak ada data uji ditulis ke database development dan tidak ada credential dicatat.

## Keputusan teknis

- `justify-end` pada container flex membuat pasangan tombol menempel ke tepi konten kanan tanpa mengubah alur caption. Bila flex membungkus kontrol pada lebar sempit, setiap baris tetap rata kanan.
- Geometri dibandingkan dengan area konten caption, bukan tepi luar kartu, sehingga padding 16/12 px tetap konsisten.
- `readPageSlugs` sekarang menunggu URL, locale, jumlah link marker, dan satu link terlihat sebelum evaluasi. Assertion array slug di pemanggil tetap menjadi pemeriksaan urutan akhir yang ketat.
- Assertion preview profil memakai intro hero secara eksplisit karena konten yang sama juga muncul pada bagian About; scope ini menghindari strict-mode ambiguity tanpa mengurangi bukti preview.
- Aset cover sintetis dipakai ulang selama satu test server scratch. Database dan upload root tetap dibersihkan di akhir fixture.
- Wave 15 ditunda sampai Wave 14 lulus dan di-commit mandor. Perapian format dokumen Wave 15 hanya dilakukan karena pemeriksaan global `bun run check` mencakup dokumen tersebut.

## Screenshot

Home kosong — desktop 1440 px:

| Bahasa/tema | Screenshot                                                                     |
| ----------- | ------------------------------------------------------------------------------ |
| ID terang   | [PNG](../../.tools/state/wave-14/after-controls-right/empty-id-light-1440.png) |
| ID gelap    | [PNG](../../.tools/state/wave-14/after-controls-right/empty-id-dark-1440.png)  |
| EN terang   | [PNG](../../.tools/state/wave-14/after-controls-right/empty-en-light-1440.png) |
| EN gelap    | [PNG](../../.tools/state/wave-14/after-controls-right/empty-en-dark-1440.png)  |

Home kosong — mobile 390 px:

| Bahasa/tema | Screenshot                                                                    |
| ----------- | ----------------------------------------------------------------------------- |
| ID terang   | [PNG](../../.tools/state/wave-14/after-controls-right/empty-id-light-390.png) |
| ID gelap    | [PNG](../../.tools/state/wave-14/after-controls-right/empty-id-dark-390.png)  |
| EN terang   | [PNG](../../.tools/state/wave-14/after-controls-right/empty-en-light-390.png) |
| EN gelap    | [PNG](../../.tools/state/wave-14/after-controls-right/empty-en-dark-390.png)  |

Matriks lengkap 1440/768/625/390/320 px untuk ID/EN dan kedua tema berada di `.tools/state/wave-14/after-controls-right/`. Screenshot dengan proyek terbit juga ada di folder yang sama: `published-id-light-1440.png`, `published-en-light-1440.png`, `published-id-dark-390.png`, dan `published-en-dark-390.png`.

## Status akhir

- Temuan aktif audit Wave 14 pada scope revisi ini telah ditangani; menunggu audit mandor. Tidak ada pekerjaan Wave 15, commit, push, atau deploy.
- Branch `codex/portfolio-rewrite`; HEAD `b726e17`, belum berubah dari baseline.
- `git status --short --branch`:

  ```text
  ## codex/portfolio-rewrite...origin/codex/portfolio-rewrite
   M .agents/skills/coder-tukang/LESSONS.md
   M messages/en.json
   M messages/id.json
   M src/modules/profile/components/public-profile.tsx
   M src/modules/projects/home-projects.ts
   M src/styles.css
   M tests/api/health.spec.ts
   M tests/api/profile.spec.ts
   M tests/api/project-order-delete.spec.ts
   M tests/api/wave-12.spec.ts
  ?? docs/agents/wave-14-audit.md
  ?? docs/agents/wave-14-tukang-handoff.md
  ?? docs/agents/wave-15-tailwind-handoff.md
  ?? "public/Image (1).svg"
  ?? "public/Image Wrapper (1).svg"
  ?? "public/Image Wrapper.svg"
  ?? public/Image.svg
  ?? public/dummy-image-grid-4.svg
  ?? public/dummy-image-grid-8.svg
  ?? public/fonts/
  ?? public/home-project-01.webp
  ?? public/home-project-02.webp
  ?? public/home-project-03.webp
  ?? public/home-project-04.webp
  ```

- Perubahan dan aset sebelumnya tetap di worktree untuk audit; tidak ada yang di-commit.
- `./scripts/rtk git diff --check`: LULUS · exit 0.
- Siap untuk audit ulang mandor; berhenti di Wave 14.

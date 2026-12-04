# Handoff tukang — revisi bukti Wave 9

Tanggal: 2026-12-04 · Branch: `codex/portfolio-rewrite`

Mandat: [handoff Wave 9](./wave-9-handoff.md). Temuan yang ditangani: [audit Wave 9](./wave-9-audit.md), sebelumnya **BELUM LULUS** karena detail berisi konten dan editor proyek belum diperiksa pada build preview.

## Cakupan

- Membuat fixture proyek sintetis bilingual pada database dan upload scratch lokal.
- Memeriksa detail publik ID/EN dan editor proyek owner pada production build preview, termasuk SSR, fokus, tautan, bahasa, console/network, dan lebar 1440/390/320 px.
- Menjalankan gate relevan dan menghapus database serta upload scratch setelah inspeksi.
- Di luar cakupan: fitur, desain, motion, deployment, commit, dan push.

## Perubahan kode

| File                                     | Perubahan                                                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/projects.$slug.tsx`          | Menambahkan skip link terjemahan dan target `main#main-content` pada detail normal serta keadaan error/404.                            |
| `tests/api/projects.spec.ts`             | Menambahkan bukti keyboard: Tab pertama memfokuskan skip link detail; Enter menuju satu target `#main-content`.                        |
| `.agents/skills/coder-tukang/LESSONS.md` | Mengganti lesson yang menganggap 404 plus E2E cukup untuk smoke detail build dengan prosedur fixture scratch dan pemeriksaan langsung. |
| `docs/agents/wave-9-tukang-handoff.md`   | Mencatat bukti audit ulang, screenshot, gate, dan cleanup scratch.                                                                     |

Perbaikan skip link berasal dari temuan langsung: sebelum patch, Tab pertama pada detail menyorot wordmark dan tidak ada target main. Assertion API yang baru lulus setelah perbaikan. Tidak ada perubahan model data, konten personal, authorization, atau desain editorial.

## Bukti detail publik pada build preview

Production build dijalankan melalui Vite preview di `http://127.0.0.1:4174` dengan `SEO_INDEXING_ENABLED=false`, origin lokal, dan database/upload scratch terisolasi.

Fixture yang sama dipakai pada semua pemeriksaan:

- ID: `Proyek Sintetis Wave 9 — Dashboard Operasional Klinik`; slug `wave9-preview-id-dcd5e62021bf`.
- EN: `Wave 9 Synthetic Project — Clinic Operations Dashboard`; slug `wave9-preview-en-dcd5e62021bf`.
- Body ID/EN berisi marker sintetis `W9-dcd5e62021bf`; cover PNG sintetis memiliki alt terjemahan di kedua locale.

Hasil:

- Respons HTML awal ID dan EN berstatus 200. String judul, body, alt cover, skip link, target `main#main-content`, dan meta `noindex, nofollow` sudah ada pada HTML server sebelum interaksi/hydration.
- H1, body, alt cover, gambar yang berhasil dimuat, tautan kembali dan semua proyek, serta slug switch bahasa sesuai locale.
- Klik switch ID→EN dan EN→ID mengubah path, `html lang`, heading, dan body ke terjemahan yang benar.
- Pada 1440, 390, dan 320 px, `documentElement.scrollWidth` sama dengan viewport untuk kedua bahasa.
- Tab pertama memfokuskan `Langsung ke konten` dengan outline solid 3 px. Enter menetapkan hash `#main-content` yang cocok dengan tepat satu `main#main-content`.
- Console detail: 0 error. Request route ID/EN berhasil; gambar cover termuat. Tidak ada failed request aset pada halaman detail yang diperiksa.

## Bukti editor privat pada build preview

Dengan proyek dan cover yang sama, owner sintetis membuka editor proyek pada preview. Halaman ID/EN menunjukkan heading terjemahan (`Edit proyek` / `Edit project`), kedua judul dan body, cover pratinjau, serta dua tautan preview privat. Lebar dokumen sama dengan viewport pada 1440/390/320 px. Halaman memakai `noindex, nofollow`.

Konteks anonim yang membuka `/admin/projects/<id>` diarahkan ke `/login`. GET langsung `/api/admin/projects/<id>` menghasilkan 401 JSON. Request API owner pada editor menghasilkan 200. Console editor owner bersih; satu console error 401 tercatat hanya setelah pengujian anonim yang memang mengharapkan penolakan tersebut.

## Fixture scratch dan cleanup

- Database fixture: database lokal `wave9_preview_5fac567a94d64c59a38faed0f92c51d6`, dimigrasikan sebelum fixture dibuat.
- Upload root: `.tools/state/wave-9/scratch-upload-5fac567a94d64c59a38faed0f92c51d6`.
- Isinya hanya owner sintetis untuk akses editor, proyek bilingual sintetis, dan cover sintetis. Tidak ada profile atau konten personal yang disalin.
- Setelah pemeriksaan, preview dihentikan, database scratch dihapus, upload root dan manifest scratch dihapus. Database development dan database test bersama tidak menjadi target fixture visual. Credential tidak dicatat.

## Gate

| Perintah                       | Hasil                                                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                | LULUS · exit 0.                                                                                                       |
| `bun run typecheck`            | LULUS · exit 0; Paraglide compile dan TypeScript selesai.                                                             |
| `bun run lint`                 | LULUS · exit 0.                                                                                                       |
| `bun run build`                | LULUS · exit 0; production client dan SSR build berhasil setelah perubahan skip link.                                 |
| `bun run db:verify:projects`   | LULUS · exit 0; migrasi scratch kosong, upgrade fixture terbit, Wave 8, pendidikan, dan pengulangan migrasi berhasil. |
| `bun run db:verify:restore`    | LULUS · exit 0; proyek/media sintetis dipulihkan; HTML dan byte gambar sama sebelum/sesudah restart.                  |
| `bun run test:api`             | LULUS · exit 0; 27/27 tes, termasuk assertion fokus detail. Tes memakai database test.                                |
| Build preview + Playwright MCP | LULUS · detail ID/EN dan editor privat diperiksa pada 1440/390/320 px; indexing nonaktif.                             |
| `git diff --check`             | LULUS · exit 0 untuk file tracked; handoff dan lesson diperiksa terpisah karena belum tracked.                        |

Fixture preview pada revisi ini dimigrasikan pada database scratch kosong sebelum inspeksi; sesudahnya gate migrasi dan pemulihan juga diulang dan lulus.

## Screenshot

Semua screenshot diabaikan Git dan berada di `/home/andriwah/craft/andri.cv/.tools/state/wave-9/`:

- Detail publik: `build-detail-{id,en}-{1440,390,320}.png`.
- Editor owner: `build-project-editor-{id,en}-{1440,390,320}.png`.

Screenshot detail dan editor memakai fixture yang sama. Tidak ada screenshot login atau data pribadi yang disimpan.

## Status

- Temuan audit bukti detail/editor pada build preview ditutup dengan fixture sintetis; inspeksi fokus juga menemukan dan memperbaiki skip link detail yang hilang.
- Screenshot dan database/upload scratch mengikuti cleanup; hanya screenshot yang diminta tersisa di `.tools/state/wave-9/`.
- `git status --short --branch`: `codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 6]`; file yang berubah di tugas ini adalah route, tes fokus, lesson, dan handoff. `.gitignore`, folder skill/template tukang, dan `wave-9-audit.md` sudah ada di working tree sebelum revisi ini dan dipertahankan.
- Tidak ada commit atau push. Berhenti untuk audit mandor.

# Audit Wave 9 — regresi akhir aplikasi lokal

Tanggal: 4 Desember 2026. Branch: `codex/portfolio-rewrite`. Status: **LULUS**. Baseline Wave 8: `bc15650`; plan Wave 9: `2a8b48a`.

## Spec

- Temuan preview detail tertutup. Handoff tukang mencatat proyek dan cover sintetis ID/EN pada database/upload scratch, respons HTML awal 200 dengan konten, alt, skip link, dan `noindex`, serta browser detail dan editor proyek privat pada 1440, 390, dan 320 px. Screenshot detail/editor untuk kedua bahasa tersedia di `.tools/state/wave-9/`. Saya membuka detail ID 320 px dan editor EN 390 px; keduanya terbaca tanpa overflow yang terlihat. Preview anonim ditolak di UI dan endpoint langsung menurut bukti handoff.
- Inspeksi menemukan skip link hilang pada detail. `src/routes/projects.$slug.tsx` kini memberi skip link terjemahan dan satu `main#main-content` pada detail terbit serta keadaan 404/error. `tests/api/projects.spec.ts` membuktikan Tab pertama memfokuskan link dan Enter menuju target pada detail ID. Handoff mencatat pemeriksaan keyboard ID/EN pada build preview.
- Database scratch Wave 9 tidak tersisa (`pg_database` mengembalikan nol nama `wave9_preview_%`); upload root fixture yang disebut dalam handoff juga sudah dihapus. Screenshot sintetis tinggal di direktori runtime yang diabaikan Git.
- Matriks regresi lain dari handoff pertama tetap didukung suite Wave 3–8 dan inspeksi build preview: publik ID/EN, admin owner-only, draft/publish/preview, urutan/featured/delete, media/CV, SEO/SSR, error aman, migrasi, serta restore. Tidak ada fitur atau motion baru.

## Standards

Perubahan source terbatas pada aksesibilitas detail dan assertion keyboard yang sesuai. Tidak ditemukan pelanggaran standar kode atau perubahan data pribadi. Lesson coder/tukang telah diperbarui agar 404 preview tidak dipakai sebagai bukti detail berisi konten; file skill dan perubahan `.gitignore` tetap bagian setup terpisah dan tidak masuk commit Wave 9.

## Pemeriksaan mandor

| Pemeriksaan                                                           | Hasil                                                             |
| --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build` | Lulus, exit 0                                                     |
| `bun run db:verify:projects`                                          | Lulus: migrasi scratch kosong/upgrade/ulang                       |
| `bun run test:api`                                                    | Lulus: **27/27** tes API/browser, termasuk skip link detail       |
| `bun run db:verify:restore`                                           | Lulus: HTML dan byte media sintetis cocok setelah restore/restart |
| `git diff --check`                                                    | Lulus sebelum staging; staged diff diperiksa sebelum commit       |

Selama suite, dev server mencetak satu `AbortError` dari adapter `srvx` ketika request ditutup; seluruh tes tetap lulus. Ini bukan klaim bahwa log server sepenuhnya bersih. Handoff preview melaporkan tidak ada console error pada detail/editor yang diuji, selain 401 yang sengaja dipicu pada konteks anonim.

## Keputusan

Wave 9 **LULUS** sebagai regresi lokal dan boleh di-commit. Ini belum mengesahkan konten yang masih perlu Andri, motion, indexing produksi, atau deployment. Motion tetap menunggu brief Andri dan akan direncanakan sebagai wave tersendiri. Tidak ada push.

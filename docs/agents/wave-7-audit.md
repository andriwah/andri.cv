# Audit Wave 7 — SEO publik dan riwayat slug

Tanggal: 3 Desember 2026. Status: **LULUS** setelah dua putaran revisi.

## Spec

- SEO publik ID/EN memakai snapshot terbit untuk title, description, canonical, hreflang, Open Graph, dan sitemap. Draft tidak bocor ke metadata atau sitemap. Admin, login, preview, 404, dan 503 memiliki `noindex` sesuai konteks.
- `SITE_ORIGIN` tervalidasi; indexing lokal default mati. `robots.txt` dan `sitemap.xml` membedakan mode indexing aktif/nonaktif. Gangguan DB menghasilkan 503, termasuk saat indexing nonaktif.
- Slug terbit dapat diubah melalui draft lalu publish. Riwayat slug mengarah 308 langsung ke slug kini dalam locale sama. Benturan current/history dan Save bersamaan diuji; mekanisme advisory lock, constraint, dan kebijakan API slug lama `404` dicatat di `wave-7-implementation-notes.md`.
- Verifier migrasi membuat scratch database sampai skema `0009`, menyisipkan publikasi ID/EN, menjalankan `0010`, memeriksa data/SEO/riwayat, lalu mengulang migrasi.
- Tes memeriksa HTML awal serta header privat, variasi prefix/slash, dan halaman desktop/mobile. Screenshot beranda 1440 dan 390 piksel ditinjau: konten sintetis terbaca dan tidak ada overflow horizontal yang terlihat.

## Standards dan keamanan

- Temuan open redirect telah ditutup. `src/server.ts` menolak path ambigu yang diawali `//` dengan HTTP 400 tanpa `Location`. Request nyata `//evil.example/` dan `///evil.example/` ditolak; `/id/?source=wave7&next=%2Fprojects` mendapat 308 ke `/id?source=wave7&next=%2Fprojects`, tetap satu origin. Slash detail proyek juga mempertahankan path/query lokal.
- Tidak ditemukan pelanggaran manual `any`, named arrow function, batas try/catch, atau pemisahan modul pada perubahan Wave 7. `as any` yang terlihat berada di route tree hasil generator.

## Verifikasi

- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`: lulus.
- `bun run db:verify:projects`: upgrade scratch `0009` → `0010` dengan publikasi sintetis dan pengulangan lulus.
- `bun run test:api`: **21/21 lulus**, termasuk SEO, slug, auth, media, profil, dan proyek.

Wave 7 siap di-commit oleh mandor. Domain produksi dan aktivasi indexing tetap menunggu brief/deployment berikutnya; tidak ada klaim bahwa `andriwah.com` sudah aktif.

# Audit Wave 8 — CMS dan kualitas statis

Tanggal: 4 Desember 2026. Branch: `codex/portfolio-rewrite`. Status: **LULUS**. Baseline fitur: Wave 7 pada `3ef0105`; commit dokumentasi mandor `84857be` terpisah dari perubahan fitur Wave 8.

## Spec

- Urutan draft dan urutan terbit dipisah; admin menyimpan draft dengan tombol keyboard Naik/Turun, sedangkan aksi Terapkan urutan menerbitkannya. Tes memeriksa reload, ID/EN, urutan stabil, featured yang belum dipublish, otorisasi owner, payload invalid, kegagalan request, dan double submit.
- Temuan error-save intermiten tertutup. `tests/api/project-order-delete.spec.ts` sekarang menahan respons fase gagal, mencocokkan request/body dan respons 503, menunggu alert, memastikan satu PUT, dan membandingkan snapshot database sebelum/sesudah. Fase sukses menahan respons 200 saat tombol disabled dan membuktikan aktivasi keyboard kedua tidak menambah PUT. Bukti run gagal lama tidak cukup untuk memastikan sebab tunggal; perbaikan menutup celah observasi tes tanpa mengubah UI tanpa dasar.
- Hapus draft dan proyek pernah terbit mengikuti aturan owner, konfirmasi, tombstone slug historis, pelepasan referensi media, 404 URL lama, dan rollback saat operasi database gagal. Tes memeriksa jalur API langsung serta UI yang relevan.
- Empty state ID/EN diuji pada database scratch; laporan `wave-8-visual-review.md` mencatat pemeriksaan publik/admin pada 1440, 1024, 768, 390, dan 320 px, termasuk keyboard, heading, alt, label, navigasi, dan overflow. Sebanyak 78 screenshot sintetis tersedia lokal di `.tools/state/wave-8/screenshots/`; artefak runtime tidak masuk commit. Motion tetap ditunda sesuai keputusan Andri.
- Inventaris kesiapan konten dan runbook backup/restore lokal tersedia. Konten pribadi/proyek yang belum diverifikasi tidak dipublish otomatis.

## Standards

- Transaksi restore urutan tes memakai satu `PoolClient` untuk `BEGIN`, seluruh `UPDATE`, `COMMIT` atau `ROLLBACK`, lalu `release()` di `finally`. Cleanup dan assertion snapshot awal/akhir dipertahankan. Temuan P1 audit sebelumnya tertutup.
- Aturan featured berada di modul proyek, lock slug memakai konstanta bernama, dan perubahan mengikuti standar tipe, named arrow function, batas modul, error handling, serta data test terisolasi. Tidak ada pelanggaran standards aktif yang memblokir.

## Pemeriksaan mandor

| Pemeriksaan                                                           | Hasil                                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build` | Lulus, exit 0                                                                        |
| `bun run db:verify:projects`                                          | Lulus: migrasi scratch kosong, upgrade terisi, backfill Wave 8, migrasi ulang        |
| `bun run test:api`                                                    | Lulus: **27/27** tes API/browser                                                     |
| `bun run db:verify:restore`                                           | Lulus: HTML proyek dan byte media sintetis cocok setelah restore scratch dan restart |
| `git diff --check`                                                    | Lulus sebelum staging; staged diff diperiksa sebelum commit                          |

## Keputusan

Wave 8 lulus dan boleh di-commit secara lokal. Push/deployment belum diminta. Brief motion dan pekerjaan Wave 9 menunggu instruksi Andri. Temuan sebelumnya beserta prompt revisinya tercatat pada histori chat dan handoff tukang; status aktif audit ini adalah **LULUS**.

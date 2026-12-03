# Revisi Wave 8 — handoff tukang

Tanggal: 2026-12-04 · Branch: `codex/portfolio-rewrite`

Mandat: [handoff Wave 8](./wave-8-handoff.md) · [audit aktif](./wave-8-audit.md)

## Cakupan

- Menutup temuan P1 transaksi restore urutan proyek dan temuan P2 error-save yang tidak konsisten.
- Mempertahankan perbaikan P1; tidak mengubah fitur CMS lainnya.
- Menunggu audit ulang mandor. Tidak ada commit atau push.

## Perubahan

| File                                     | Perubahan dan alasan                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/api/project-order-delete.spec.ts` | Mempertahankan restore satu `PoolClient` di `afterAll`. Skenario error-save merekam request/body dan response/status, menahan semua PUT fase gagal, memastikan satu PUT 503, alert gagal, dan snapshot database tidak berubah. Fase simpan sukses juga memakai gate response untuk menguji double-submit tanpa timer. |
| `.agents/skills/coder-tukang/LESSONS.md` | Menambah pelajaran agar tes failure-injection mengorelasikan aksi, request, response, jumlah request, dan persistensi; mock yang hanya menggagalkan request pertama dapat membiarkan request berikutnya tersimpan.                                                                                                    |

## Bukti temuan

- **P1 transaksi restore:** `afterAll` menggunakan satu `PoolClient` untuk `BEGIN`, seluruh `UPDATE`, `COMMIT`/`ROLLBACK`, lalu `release()` di `finally`. Cleanup proyek/media dan assertion snapshot sebelum/sesudah tetap ada.
- **Sumber error-save intermiten:** audit lama tidak menyimpan log request dari run gagal, jadi jumlah/status request pada run itu tidak dapat dipulihkan. Source tes lama hanya menggagalkan PUT pertama, meneruskan PUT berikutnya ke server setelah timer 250 ms, lalu mengassert alert tanpa menunggu response 503 tertentu atau memastikan database tetap sama. PUT berikutnya dapat menyimpan urutan dan menampilkan status sukses.
- **Reproduksi gagal deterministik:** promise gate menahan seluruh PUT sampai request pertama tercatat. Tes menunggu response PUT 503 yang tepat, memeriksa alert gagal, memastikan hitungan request satu, mencocokkan method/body dan response 503, lalu membandingkan snapshot `{ id, sort_order, published_sort_order }` sebelum dan sesudah. State database tetap identik.
- **Simpan sukses/double-submit:** gate menahan response sukses 200. Setelah request pertama terlihat dan tombol disabled, tes menekan Enter lagi, memastikan tidak ada PUT tambahan, baru melepas response. Body/status teramati; dua aktivasi menghasilkan tepat satu PUT 200. Tidak ada timer baru untuk mengatur urutan event.
- **Diagnosis:** bukti mendukung race pada test harness lama: ia hanya menggagalkan request pertama dan tidak mengorelasikan alert ke response/state. Log run gagal lama tidak tersedia untuk memastikan apakah saat itu ada PUT kedua. Reproduksi terkontrol tidak menghasilkan request ganda UI; komponen UI tidak diubah.

## Pemeriksaan

| Perintah                             | Hasil aktual                                                                                                                                                                             |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                      | LULUS · exit 0.                                                                                                                                                                          |
| `bun run typecheck`                  | LULUS · exit 0.                                                                                                                                                                          |
| `bun run lint`                       | LULUS · exit 0.                                                                                                                                                                          |
| `bun run build`                      | LULUS · exit 0 · client dan SSR berhasil.                                                                                                                                                |
| `bun run db:verify:projects`         | LULUS · exit 0 · migrasi scratch kosong, upgrade/backfill Wave 8, dan pengulangan migrasi lulus.                                                                                         |
| `bun run db:verify:restore`          | LULUS · exit 0 · HTML dan byte media cocok sebelum/sesudah restore scratch serta restart aplikasi.                                                                                       |
| `bun run test:api`                   | LULUS · exit 0 · 27/27 tes, termasuk skenario order baru dan restore snapshot.                                                                                                           |
| Tes order terfokus `--repeat-each=3` | LULUS · exit 0 · 3/3 pengulangan setelah response gate final. Playwright dijalankan lewat helper sementara `/tmp/repeat-wave8-order-test.mjs` dengan akun/database lokal test yang sama. |
| `git diff --check`                   | LULUS · exit 0. File baru juga diperiksa oleh `bun run check`.                                                                                                                           |

## Keputusan teknis

- Tidak mengubah UI karena bukti request/response tidak mereproduksi request ganda; mock lama yang hanya menolak request pertama merupakan celah determinisme.
- Kedua fase memakai promise gate: semua PUT pada fase gagal ditolak sampai assertion selesai; response sukses baru dilepas setelah tes mengirim aktivasi kedua saat tombol disabled.
- P1 restore tetap memakai satu `PoolClient`, tanpa dependency atau perubahan database.

## Status akhir

- P1 transaksi restore tetap tertutup; temuan P2 error-save diperbaiki pada test harness. Keputusan lulus tetap milik mandor.
- Branch: `codex/portfolio-rewrite`, HEAD `84857be`, ahead 4 dari `origin/codex/portfolio-rewrite`. Commit tersebut dibuat oleh Andri; tukang tidak membuat commit.
- Perubahan Wave 8 yang sudah ada sebelum revisi tetap terjaga. `tests/api/project-order-delete.spec.ts` masih berstatus untracked sebagai bagian working tree Wave 8.
- Tidak ada commit/push; berhenti untuk audit ulang mandor.

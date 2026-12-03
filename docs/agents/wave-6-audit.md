# Audit Wave 6 — media lokal

Tanggal: 3 Desember 2026. Status: **LULUS**.

## Hasil audit ulang

1. **Pencabutan akses media:** `src/routes/api/media/$mediaId.ts` kini memakai `Cache-Control: no-store` untuk respons berhasil maupun 404. Pemeriksaan referensi snapshot terbit tetap dilakukan per request. Tes membuktikan URL sampul dan CV lama menjadi 404 setelah penggantian publikasi, unpublish proyek, atau pelepasan CV.
2. **Upload bersamaan dengan aksi editor:** `MediaPicker` mengirim status upload ke editor proyek dan profil. Guard handler dan tombol/link mencegah Save, Preview, dan Publish saat upload berlangsung; saat Save berlangsung, kontrol media dan input lain dinonaktifkan agar respons Save tidak menghapus perubahan yang lebih baru. Playwright menahan request upload dan Save untuk menguji urutan ini pada kedua editor.
3. **Batas request:** endpoint upload membaca stream dengan batas sebelum `formData()`, termasuk request tanpa `Content-Length`. Tes mengirim multipart chunked di atas batas dan memverifikasi 413 tanpa file atau metadata baru.
4. **Rollback file:** kegagalan cleanup setelah insert metadata gagal dicatat dengan konteks aman. Tersedia `scripts/media/cleanup-orphans.ts` yang dibatasi pada database lokal dan hanya menghapus file tanpa metadata berumur lebih dari 24 jam; tes memverifikasi rollback normal ketika insert DB gagal.

## Verifikasi

- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`: lulus.
- `bun run db:verify:projects`: migrasi database scratch kosong dan pengulangan lulus.
- `bun run test:api`: **19/19 lulus**, termasuk skenario auth, media, publikasi, restart server, dan regresi profil/proyek.
- `git diff --check`: lulus.
- Screenshot E2E publik dan admin mobile ditinjau; konten terbaca tanpa overflow yang terlihat. Tes media mencakup ukuran tampilan desktop/mobile.

## Batas hasil

File yang sudah diunduh pengunjung sebelum akses dicabut tetap berada di perangkatnya. Kebijakan `no-store` mencegah cache HTTP menyajikan ulang file tanpa otorisasi terbaru, tetapi tidak dapat menarik salinan yang sudah dimiliki pengunjung.

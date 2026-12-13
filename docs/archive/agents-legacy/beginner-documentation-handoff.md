# Handoff revisi dokumentasi A–Z untuk pembaca pemula

Tanggal: 5 Desember 2026. Branch: `codex/portfolio-rewrite`. Dasar: [audit dokumentasi pemula](./beginner-documentation-audit.md). Status Wave 9 dan koleksi Bruno tidak berubah. Tukang menulis panduan, mandor mengaudit lalu commit setelah lulus.

## Hasil yang dituju

Orang yang baru belajar pemrograman dapat menjelaskan alur browser–server–database–file; menjalankan web lokal dari checkout bersih; memahami CMS draft/preview/publish; menemukan file untuk satu fitur FE/BE; membuat tes; menambah request Bruno; dan memahami backup/restore tanpa menebak istilah atau menyalin rahasia.

## Urutan pengerjaan

1. **Navigasi dan model mental:** jadikan `README.md` pintu masuk Indonesia yang ringkas: proyek ini apa, dua jenis pengguna, peta alur, prasyarat, dan tabel “jika ingin X, baca Y”. Buat `docs/guides/glossary.md`. Perbarui `CONTEXT-MAP.md` dengan satu request publik dan satu aksi admin dari URL sampai database/file. Pindahkan detail migrasi historis keluar dari quick start.
2. **Operasi dari nol:** perjelas `local-a-to-z.md` dan runbook. Jalur utama portabel: template env → dependency → PostgreSQL → migrasi → owner → server → cek health → CMS → stop. Jalur env lama mesin Andri diberi label opsional. Setiap command diberi konteks, dampak, hasil, dan pemecahan masalah. Jangan mengasumsikan data dev sudah ada.
3. **Mengubah fitur:** perluas `workflow.md` dan `development.md` dengan satu perubahan kecil yang ditelusuri ke file aplikasi aktual: kebutuhan → route/komponen → validasi → server → DB/migrasi bila perlu → kedua bahasa → tes → dokumentasi API. Bedakan contoh konseptual dari kode siap tempel.
4. **Alat kerja:** perluas `testing.md`, `bruno-local.md`, `libraries.md`, dan `folders-and-config.md`. Beri contoh GET health, satu assertion Playwright, satu request Bruno baru, dev/test, arti library/config dalam skenario, dan kategori manual/generated/ignored. Jelaskan Playwright MCP headed versus runner headless.
5. **Status dokumen:** buat indeks `docs/agents/README.md` yang memisahkan acuan saat ini, keputusan terbuka, dan sejarah wave. Perbaiki status usang di `portfolio-master-plan.md` secara minimal dan beri bukti; jangan menghapus jejak keputusan atau menganggap motion/konten pribadi sudah final.

## Pola penjelasan

Untuk konsep penting gunakan **definisi sederhana → analogi singkat → padanan proyek → contoh kecil → hasil yang diperiksa**. Contoh: “Route adalah alamat tujuan di web. Seperti nomor ruang gedung. Di proyek ini `/api/health` ditangani `src/routes/api/health.ts`; setelah server hidup, GET membalas status database.” Analogi membantu mengingat, lalu detail teknis harus tepat.

Contoh selalu sintetis. Tunjukkan draft judul proyek ID/EN yang belum tampil publik sampai publish. Tunjukkan placeholder env, bukan secret. Bruno memakai request read-only untuk demo; dokumentasikan mutasi admin tanpa mengirimnya ke `andri_dev` sebagai smoke. Restore hanya ke scratch dan tidak menimpa sumber.

## Kriteria penerimaan

- README, CONTEXT-MAP, tujuh guide, dan runbook saling terhubung; glosarium menjelaskan istilah inti; dokumen sejarah punya indeks/status.
- Setup dari checkout bersih tidak bergantung pada file di folder induk. Script/path/port/database/respons contoh cocok dengan source/config.
- Ada contoh tertelusur untuk publik, admin draft/preview/publish ID/EN, perubahan FE/BE, Playwright, dan Bruno. Bedakan read-only dari mutasi.
- Paket/tool `package.json`, folder penting termasuk ignored/generated, dan file konfigurasi aktif tetap tercakup dengan alasan pakai dan lokasi.
- Tidak ada secret/data pribadi tak berizin, klaim Bruno auto-generated, klaim MCP/runner keliru, atau perintah menghapus volume. Arsip lama tidak diam-diam diubah.
- `bun run check`, `git diff --check`, pemeriksaan tautan Markdown, dan audit manual sampel perintah/path/response lulus. Karena scope prosa, gate app penuh hanya bila kode berubah; perubahan kode perlu scope terpisah.

## Bukti serah terima

Tukang menulis `docs/agents/beginner-documentation-tukang-handoff.md`: daftar dokumen, kebutuhan → dokumen, contoh dan sumber verifikasi, hasil pemeriksaan, batas verifikasi, status/diff. Jangan commit/push/deploy. Mandor audit ulang lalu commit jika lulus.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan revisi dokumentasi pemula di branch codex/portfolio-rewrite. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/mandor-workflow.md, docs/agents/beginner-documentation-audit.md, dan docs/agents/beginner-documentation-handoff.md. Periksa git status sebelum mulai; jangan menimpa perubahan lain.

Tujuan: dokumentasi utama proyek dapat dibaca orang yang baru belajar pemrograman. Revisi README.md, CONTEXT-MAP.md, tujuh file docs/guides/, dan docs/runbooks/local-portfolio-backup-restore.md. Tambahkan glosarium dan indeks docs/agents/README.md. Rapikan status keputusan usang pada portfolio-master-plan.md tanpa menghapus histori; wave/audit lama tetap arsip.

Ikuti urutan handoff: model mental/navigasi; setup portabel dari .env.example; contoh nyata alur publik dan admin draft/preview/publish dua bahasa; tutorial perubahan FE–BE dan tes; Bruno manual; library, folder ignored/generated, konfigurasi; backup/restore scratch yang aman. Setiap istilah penting diberi definisi sederhana, analogi tepat, pemetaan ke file/endpoint nyata, contoh sintetis, hasil yang diharapkan, dan kesalahan umum. Jelaskan endpoint baru tidak otomatis muncul di Bruno; .bru ditambah manual. Bedakan Playwright MCP headed dari runner test headless, DB dev dari test, dan teks UI Paraglide dari konten CMS PostgreSQL.

Jangan baca/cetak/commit .env.local atau data/credential nyata. Jangan jalankan mutasi Bruno pada andri_dev untuk smoke. Jangan hapus volume Docker. Jangan ubah kode aplikasi. Cocokkan script, path, endpoint, respons, dan contoh dengan package.json, .env.example, config, route, tes, serta koleksi Bruno. Jalankan bun run check, git diff --check, dan pemeriksaan tautan Markdown lokal; laporkan hasil aktual. Tulis docs/agents/beginner-documentation-tukang-handoff.md berisi perubahan, contoh dan sumber verifikasinya, hasil cek, batas verifikasi, serta status/diff. Berhenti tanpa commit/push/deploy untuk audit mandor.
```

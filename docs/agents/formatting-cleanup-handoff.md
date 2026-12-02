# Handoff tukang — konsistensi format repo

Status: pekerjaan kebersihan kode setelah Wave 3 (`5dfa75c`). Audit fitur Wave 3 sudah **lulus**. Pemeriksaan `bun run check` masih gagal pada 41 file lintas Wave 1–3; pekerjaan ini tidak membuka kembali audit autentikasi.

## Prompt siap kirim

```text
Kerjakan perapian format repo pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/coding-standards.md, dan docs/agents/formatting-cleanup-handoff.md. Jangan commit atau push; mandor akan audit dan commit.

Tujuan: `bun run check` lulus secara konsisten tanpa mengubah perilaku aplikasi. Periksa penyebab ketidakcocokan Prettier pada file lama dan baru. Tentukan kebijakan format yang jelas untuk source, dokumen, file migrasi/snapshot, serta file generated; jangan sekadar menjalankan format massal tanpa meninjau diff. Bila perlu, atur konfigurasi atau pengecualian Prettier dan dokumentasikan alasannya. Rapikan whitespace akhir file yang membuat `git diff --check` gagal.

Pertahankan aturan coding: functional programming, named arrow functions (`const hitung = () => {}`), tipe konkret tanpa `any` manual, pemisahan modul yang bersih, dan try/catch pada batas operasi yang dapat gagal. Jangan mengubah logika auth, database, konten, desain, atau menambah fitur. Jangan memasukkan perubahan `.gitignore` yang sudah ada sebelum tugas ini tanpa alasan terkait format.

Jalankan dan laporkan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test:api`, dan `git diff --check`. Serahkan ringkasan kebijakan format, daftar file berubah, alasan untuk file generated, serta git diff/status. Mandor akan audit sebelum commit.
```

# Handoff: Bruno untuk API lokal

Status: siap dikerjakan coder/tukang. Tanggal: 4 Desember 2026.

## Tujuan dan kondisi awal

Andri ingin memakai Bruno sebagai klien API lokal gratis, dengan request dan dokumentasi tersimpan di repo agar mandor dapat meninjau serta memperbaruinya. Ini pekerjaan tooling terpisah dari wave aplikasi; tidak mengubah perilaku portfolio.

Mesin saat diperiksa: Ubuntu 26.04.1 LTS `x86_64`. `flatpak`, remote `flathub`, dan VS Code tersedia. Bruno belum terlihat terpasang melalui perintah, paket Debian, Snap, atau Flatpak. Flathub menyediakan `com.usebruno.Bruno` stable untuk `x86_64`. Aplikasi dev memakai `http://127.0.0.1:3000`; endpoint awal untuk smoke test adalah `GET /api/health`. Repo bersih pada branch `codex/portfolio-rewrite`, commit awal `aa9d596`.

## Keputusan setup

1. Pasang **Bruno desktop** dari Flathub stable yang sudah terkonfigurasi: `flatpak install flathub com.usebruno.Bruno`. Jika kebijakan mesin meminta otorisasi sistem, hentikan hanya pada langkah otorisasi itu dan minta Andri menyelesaikannya. Setelah terpasang, cek `flatpak info com.usebruno.Bruno` dan jalankan dengan `flatpak run com.usebruno.Bruno`. Jika sesi GUI tidak tersedia, laporkan batas verifikasi secara jujur.
2. Buat koleksi Bruno khusus API portfolio di repo, misalnya `api/bruno/`, memakai format native yang dihasilkan Bruno versi terpasang. Buat environment `Local` dengan base URL loopback. Request pertama `GET {{baseUrl}}/api/health` diberi nama, deskripsi singkat, dan pemeriksaan status sesuai kontrak endpoint. Tambahkan request publik lain hanya setelah membaca route dan memverifikasi kontraknya.
3. Dokumentasikan tujuan API, cara menjalankan aplikasi lokal, arti environment, serta aturan autentikasi admin dalam koleksi. Jangan masukkan email/password owner, cookie, token, isi `.env.local`, atau data pasien/klien ke file Git. Variabel rahasia tetap lokal dan diabaikan Git.
4. Tambahkan panduan Markdown singkat untuk membuka koleksi di Bruno, memilih environment, menjalankan request health, dan memperbarui request/dokumentasi saat API berubah. Tautkan dari panduan testing/development yang relevan. Jangan tambah dependency runtime aplikasi. Bruno CLI tidak diperlukan pada setup awal.
5. Bruno adalah klien manual dan sumber dokumentasi request. Playwright tetap sumber tes otomatis. Koneksi MCP Bruno tidak termasuk scope; mandor bekerja melalui file koleksi di repo.

## Kriteria penerimaan dan bukti

- `flatpak info com.usebruno.Bruno` menunjukkan paket terpasang; aplikasi GUI berhasil dibuka, atau kendala GUI dicatat dengan bukti.
- Koleksi dapat dibuka Bruno dari repo dan `GET /api/health` menghasilkan respons yang sesuai saat database dan dev server berjalan. Jalankan setup lokal sesuai `README.md`.
- Koleksi dan panduan akurat serta bebas rahasia/data sensitif. `git diff --check` bersih.
- Serah terima menyebut versi Bruno, cara instalasi, file yang diubah, request yang dicoba, respons aktual, dan keterbatasan. Jangan klaim lulus bila dev server atau GUI belum dapat dijalankan.
- Tukang berhenti sebelum commit, push, atau deploy. Mandor mengaudit dan membuat commit lokal setelah lulus.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan setup Bruno lokal di /home/andriwah/craft/andri.cv pada branch codex/portfolio-rewrite. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/mandor-workflow.md, README.md, docs/guides/testing.md, dan docs/agents/bruno-local-setup-handoff.md. Periksa git status/diff dahulu. Ikuti seluruh scope, keputusan, dan kriteria penerimaan pada handoff: instal Bruno desktop dari Flathub stable, verifikasi GUI bila sesi mendukung, buat koleksi API native di repo dengan environment Local dan GET /api/health terdokumentasi, lalu tulis panduan penggunaan singkat dan tautkan dari docs yang relevan. Baca route sebelum menambah request lain; jangan menebak kontrak. Jangan simpan rahasia, cookie, kredensial, atau isi .env.local di Git. Bruno untuk request manual/dokumentasi; Playwright tetap tes otomatis. Jangan menambah dependency aplikasi atau mengubah fitur portfolio. Jalankan smoke request pada server lokal, periksa git diff --check dan diff rahasia, lalu serahkan bukti versi/instalasi/GUI/request/respons/file yang berubah serta kendala aktual. Jangan commit, push, atau deploy. Berhenti untuk audit mandor.
```

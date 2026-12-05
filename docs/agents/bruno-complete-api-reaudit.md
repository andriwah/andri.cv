# Audit ulang koleksi Bruno lengkap

Status: **BELUM LULUS** · 5 Desember 2026. Baseline `af0de12` pada `codex/portfolio-rewrite`. Revisi tukang dan audit awal masih belum di-commit.

## Temuan audit sebelumnya

- **Tertutup:** `POST /api/admin/profile/publish` kini mendokumentasikan `200 {"success":true}`, sesuai handler.
- **Tertutup:** 26 request punya `Source route` ke file `.ts` yang ada. Contoh respons sederhana berupa JSON valid; respons dinamis/biner diberi schema field/header. Koreksi `GET /api/admin/media` dari 503 ke 500 sesuai catch handler.
- **Tertutup:** panduan menyatakan `db:up`/migrasi selesai di prompt dan hanya terminal dev server perlu tetap berjalan. Panduan tidak lagi mengklaim mutasi Bruno pada server test tersedia tanpa setup terverifikasi.

## Pemeriksaan mandor

- Ada 26 file request, dan pemeriksaan file `Source route` menemukan 26 rujukan ke file yang ada. Koleksi tetap memakai `baseUrl` loopback dan placeholder ID/slug sintetis.
- `bun run check` dan `git diff --check` lulus. Tidak ada source aplikasi yang berubah. Smoke read-only audit sebelumnya berhasil: health 200, list proyek ID/EN 200 kosong, private-check anonim 401. Pada revisi ini mandor tidak mengulang Playwright maupun mengirim mutasi; handoff tukang melaporkan 26 request dibuka di Bruno tanpa parse error.
- Perubahan `.agents/skills/coder-tukang/LESSONS.md` berisi pelajaran audit yang relevan; tidak ditemukan instruksi yang bertentangan dengan handoff.

## Temuan aktif

1. **P1 — Alur admin Bruno tidak dapat diikuti menurut panduan sendiri.** `docs/guides/bruno-local.md:56–60` menginstruksikan login owner, `get-session`, `private-check`, dan logout dari Bruno. Namun `docs/guides/bruno-local.md:66` melarang menekan **Send** pada sign-in maupun logout saat environment **Local** dipilih; pada baris 68 dinyatakan belum ada environment/server test manual. Dengan setup yang tersedia, pengguna tidak bisa membuat sesi Bruno sehingga seluruh GET admin tetap 401. Bedakan operasi sesi yang dilakukan secara sadar untuk mengakses data sendiri dari mutasi konten portfolio. Beri prosedur yang konsisten: izinkan login owner dan logout manual pada Local dengan prompt rahasia dan jelaskan bahwa keduanya menulis/mencabut sesi, sementara operasi yang menimpa/publish/upload/delete konten tetap tidak untuk dicoba sebagai smoke di development. Jika tim ingin melarang semua perubahan state termasuk sesi di Local, sediakan environment/server test terisolasi yang sungguh dapat dipakai dan diverifikasi; jangan biarkan dua instruksi saling bertentangan.

## Keputusan

Belum lulus; jangan commit/push pekerjaan tukang. Audit berikutnya memeriksa konsistensi langkah login → sesi → admin GET → logout, batas mutasi, serta gate dokumentasi. Tidak perlu mengulang seluruh suite Playwright bila hanya teks panduan berubah.

## Prompt revisi siap kirim kepada coder/tukang

```text
Perbaiki satu blocker pada docs/agents/bruno-complete-api-reaudit.md di branch codex/portfolio-rewrite. Baca handoff Bruno lengkap dan panduan sekarang. Bagian login/logout dan batas Local harus konsisten: dengan setup yang ada, Andri perlu dapat login owner secara sadar melalui prompt rahasia Bruno di Local, memeriksa get-session dan private-check, membaca GET admin, lalu logout. Jelaskan bahwa login/logout mengubah sesi saja dan tidak mengubah konten portfolio; jangan melarang keduanya secara blanket. Tetap larang menjalankan contoh POST/PUT/DELETE yang mengubah proyek/profil/media/publikasi pada development sebagai smoke atau lewat Collection Runner. Jika memilih larangan total pada Local, sediakan dan verifikasi server+environment test terisolasi yang benar-benar dapat dipakai; jangan hanya menyarankan konsep. Perbarui docs/guides/bruno-local.md dan handoff tukang; sentuh file koleksi hanya bila diperlukan. Verifikasi tidak ada kontradiksi di semua bagian panduan/folder docs, tidak ada rahasia, 26 request tetap utuh, bun run check dan git diff --check lulus. Jelaskan bukti login-cookie-admin: apa yang benar-benar diuji di Bruno dan apa yang hanya dibuktikan Playwright; jangan klaim pengujian yang belum dilakukan. Jangan jalankan mutasi konten pada andri_dev. Jangan commit, push, deploy, atau ubah source API. Berhenti untuk audit mandor.
```

# Audit aktivasi tooling dan instruksi tukang

Tanggal: 1 Desember 2026. Repo: `/home/andriwah/craft/andri.cv`.

## Keputusan mandor

Pertahankan instalasi yang sudah bekerja. Prioritas pekerjaan adalah membuktikan hook otomatis pada host Codex yang digunakan, lalu memperbaiki integrasi hanya jika bukti menunjukkan kegagalan. Instal ulang seluruh tooling belum diperlukan. Scope hanya tooling agent; kode portfolio tidak perlu diubah.

## Pemeriksaan plugin

TokenEconomizer terpasang sebagai bundle lokal dengan wrapper `scripts/te` dan `scripts/te-hook`. Menurut `tooling.md`, integrasinya melalui hook proyek, bukan registrasi marketplace global.

Bukti audit:

- `./scripts/te status` berhasil, tetapi menunjukkan 0 folded sessions, 0 prompts observed, dan catalog belum tersedia.
- `./scripts/te doctor` berhasil: Python tersedia, state writable, proyek trusted, dan tidak ada errors.log.
- Konfigurasi `.codex/hooks.json` memuat SessionStart, UserPromptSubmit, PostToolUse, Stop, dan SessionEnd.
- JSON hook dan TOML proyek berhasil diparse.

Kesimpulan: CLI siap digunakan; aktivasi otomatis belum terverifikasi. Angka 0 sendiri tidak membuktikan plugin rusak. Doctor menyatakan `hook in no settings file` untuk RTK meskipun `.codex/hooks.json` ada; selidiki cakupan deteksinya sebelum menyimpulkan hook hilang.

## Pemeriksaan proxy

RTK 1.3.0 terpasang dan bekerja melalui `./scripts/rtk`. Perintah git status berhasil; `gain` mencatat penggunaan dan penghematan. Ini membuktikan eksekusi eksplisit, bukan rewrite otomatis.

Hook RTK dikonfigurasi sebagai PreToolUse dengan matcher `Bash`. Sesi audit menggunakan tool `exec_command`; kompatibilitas event/matcher host belum terbukti.

Istilah proxy diinterpretasikan sementara sebagai RTK, yaitu perantara output perintah. Tidak ditemukan referensi proxy jaringan di konfigurasi proyek, scripts, dan docs/agents yang diperiksa. Jika pengguna bermaksud proxy API/HTTP lain, identifikasi nama serta lokasi konfigurasinya sebelum mengubah apa pun; jangan menyatakan proxy jaringan aktif berdasarkan tes RTK.

## Pemeriksaan skill

Ada 33 direktori skill dengan `SKILL.md` di `.agents/skills/`. Sebagian skill proyek terlihat di katalog sesi audit, termasuk design-taste-frontend dan sejumlah skill engineering. Ini membuktikan discovery sebagian katalog, bukan bahwa seluruh 33 skill bisa dipanggil atau otomatis dieksekusi.

Workflow opsional `setup-matt-pocock-skills` belum dijalankan menurut panduan instalasi. Itu bukan syarat agar skill individual berfungsi. Pemilihan issue tracker dan pembuatan resource eksternal berada di luar pekerjaan ini.

## Langkah eksekusi

1. Baca `AGENTS.md`, `RTK.md`, `docs/agents/tooling.md`, source lock, wrapper, serta konfigurasi lokal. Catat versi host Codex yang benar-benar digunakan. Pertahankan perubahan pengguna yang sudah ada, termasuk `.gitignore` yang modified saat audit. Selesai ketika baseline tercatat tanpa credential atau isi percakapan pribadi.
2. Validasi dukungan hook pada versi dan surface Codex tersebut menggunakan dokumentasi resmi atau implementasi host yang tersedia. Cocokkan lokasi konfigurasi, event, matcher, payload dan bentuk respons rewrite dengan implementasi adapter lokal. Jangan mengganti matcher hanya berdasarkan nama tool yang terlihat. Selesai ketika kompatibilitas setiap hook punya dasar yang dapat dirujuk.
3. Jalankan sesi baru di repo yang sama, dengan trust/hook diaktifkan jika host memang mensyaratkannya. Rekam baseline state sebelum sesi; lakukan prompt dan perintah baca sederhana, lalu akhiri sesi secara normal. Bandingkan state/log setelahnya dan kaitkan dengan sesi uji. Selesai ketika terdapat bukti event nyata dari host untuk TokenEconomizer, atau keterbatasan host tercatat jelas. Pemanggilan `te-hook` secara manual hanya tes adapter, bukan bukti integrasi otomatis.
4. Uji RTK otomatis dengan perintah baca yang didukung tanpa prefix RTK pada sesi uji. Gunakan trace hook atau bukti rewrite yang tersedia, dibantu perbandingan `gain`. Pisahkan hasil ini dari pemanggilan wrapper eksplisit. Jika host tidak mendukung rewrite tersebut, dokumentasikan penggunaan `./scripts/rtk` sebagai fallback. Selesai ketika status otomatis dan eksplisit dilaporkan terpisah dengan bukti.
5. Bandingkan 33 skill lokal dengan katalog host yang baru dimuat. Untuk yang tidak muncul, periksa aturan discovery dan metadata host; perbaiki hanya kesalahan yang terbukti. Uji satu skill yang aman tanpa efek eksternal. Selesai ketika setiap skill tercatat discovered atau memiliki alasan belum ditemukan; instalasi saja tidak cukup.
6. Jika diperlukan perbaikan, buat perubahan minimal pada konfigurasi/wrapper yang relevan, lalu ulangi tes yang sebelumnya gagal. Generator `scripts/configure-agent-hooks.py` menolak menimpa konfigurasi yang sudah ada: gabungkan konfigurasi dengan menjaga customization, bukan menghapusnya. Selesai ketika hasil uji sesuai perilaku yang didokumentasikan.
7. Perbarui `docs/agents/tooling.md` dengan hasil aktual dan keterbatasannya. Laporkan file berubah, perintah verifikasi, serta status masing-masing komponen. Jangan mengklaim penghematan TokenEconomizer sebelum ada data sesi yang mendukung.

## Kriteria penerimaan

- RTK eksplisit tetap bekerja; status rewrite otomatis terbukti atau fallback dijelaskan.
- TokenEconomizer CLI sehat; status hook dibuktikan melalui sesi host nyata atau dinyatakan belum didukung/terblokir dengan alasan spesifik.
- Seluruh 33 skill sudah dicocokkan terhadap discovery host.
- Identitas proxy jelas; proxy jaringan tidak dianggap sudah diperiksa oleh audit RTK.
- Tidak ada perubahan kode portfolio, penghapusan customization, atau publikasi resource eksternal.
- Laporan membedakan terpasang, bisa dijalankan, dan aktif otomatis.

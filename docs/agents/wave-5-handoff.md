# Wave 5 — profil terstruktur dan beranda editorial

Status: handoff tukang setelah Wave 4 lulus (`88ec1b2`). Dibuat 2 Desember 2026. Mandor menyusun keputusan, Markdown, audit, dan commit setelah lulus; tukang mengubah kode. Jangan commit atau push.

## Keputusan scope dan desain

Wave ini menyelesaikan **profil publik dua bahasa** yang dapat diperbarui oleh Andri melalui admin, lalu menyusun **beranda editorial responsif** dari profil dan proyek yang sudah terbit. Halaman proyek dari Wave 4 tetap dipakai; perapian tampilannya boleh dilakukan agar satu sistem visual konsisten. Media upload, CV download, SEO lengkap, redirect slug, deployment, dan motion ditangani wave berikutnya.

Pilih dasar terang hangat yang sudah muncul di Wave 4, teks hampir hitam, garis pemisah tipis, serta tipografi display besar dan padat. Gunakan KAJO sebagai referensi ritme editorial, bukan template untuk disalin. Pengaruh Rolling Stone/Thrasher cukup pada keberanian tipografi; jangan menambah grunge berat. Warna aksen sementara hanya untuk fokus/tautan penting, tanpa palet baru yang mendominasi. Tidak ada hero gelap, animasi masuk, scroll effect, atau parallax pada wave ini. Keputusan Andri bahwa motion dikerjakan paling akhir mengungguli aturan motion generik dalam skill desain.

Tidak ada foto Andri atau screenshot proyek yang telah disetujui. Hero boleh mengandalkan nama, jabatan, dan copy; kartu proyek tanpa aset memakai tipografi dan informasi nyata, bukan kotak visual kosong, stok yang seolah hasil kerja Andri, logo klien, atau ilustrasi produk karangan. Saat tidak ada proyek terbit, tampilkan empty state yang jujur dan rapi. Jangan mengisi proyek sintetis ke database development/publik hanya agar grid terlihat penuh.

## Konten yang boleh dipakai

Gunakan [brief konten](./portfolio-content-brief.md) sebagai sumber fakta dan copy awal. Identitas utama: **Andri Wahyudi — Software Engineer**. Jabatan perusahaan saat ini: **Officer Software Engineer — Enterprise**, PT JAGA / Assist.id. Masa kerja di perusahaan sejak Mei 2023, tetapi **jangan** menyatakan jabatan tersebut sudah berlaku sejak Mei 2023. Pekerjaan full stack dengan React, LoopBack, dan MongoDB dimulai November 2026. Pengalaman `3+ tahun` mencakup perjalanan frontend; jangan menyebut `3+ tahun full stack`.

Pengalaman yang boleh dijelaskan: pengembangan fitur aplikasi klinik/rumah sakit, RME dan workflow rumah sakit, kerja bersama produk/desain/backend, serta migrasi logika antrean ke backend untuk pasien umum, BPJS, dan VClaim **hanya sebagai uraian kontribusi tingkat tinggi**, tanpa data pasien, nama klien, metrik, atau klaim hasil yang belum dibuktikan. Jangan menyebut jumlah klien. Pendidikan: S1 Ilmu Pemerintahan, Universitas Islam Riau (2021); SYNRGY Academy Full Stack Web Developer (Agustus 2022–Februari 2023). Current stack hanya React, LoopBack, MongoDB; teknologi lain yang ada di CV ditempatkan sebagai pengalaman sebelumnya bila diperlukan, bukan current stack.

Kontak publik: `andriiwah@gmail.com`, LinkedIn `linkedin.com/in/andri-wahyudi-bb4286242`, GitHub `github.com/andriwah`. Nomor telepon dan tombol CV tidak ditampilkan sampai Andri memilihnya dan file final tersedia. Data kontak asli dari Andri mengungguli aturan kontak contoh dalam skill desain. Jangan menganggap `andriwah.com` sudah aktif atau memakai domain itu untuk canonical tanpa verifikasi.

Copy di brief masih **draf editorial**. Tukang boleh menaruhnya sebagai draft lokal agar Andri dapat meninjau melalui admin/preview, tetapi jangan otomatis publish profil pada migrasi, seed test, atau startup aplikasi. Pengujian memakai data sintetis di database test. Publik hanya membaca snapshot yang sudah diterbitkan pemilik.

## Model dan admin

1. Tambah modul `src/modules/profile/` dengan schema input Zod, operasi server, komponen form, dan tampilan publik. Gunakan model singleton berstruktur jelas; dokumen profil dapat disimpan sebagai JSONB bertipe dan tervalidasi bila itu menjaga migrasi sederhana. Pisahkan draft dan snapshot terbit untuk **semua** field publik, termasuk kontak, stack, dan urutan pengalaman/pendidikan, agar save draft tidak mengubah situs langsung. Jangan membuat page builder atau tabel generik untuk semua jenis konten.
2. Field minimal: identitas/nama, headline dan intro per bahasa, lokasi, employer/jabatan sekarang, satu riwayat kerja dengan periode perusahaan, ringkasan kontribusi, pendidikan/pelatihan, current stack, dan tautan kontak. Field yang sama secara makna mengikuti ID/EN. Data tanggal/URL dapat disimpan sekali dalam objek terstruktur tetapi ikut tersalin saat publish. Batasi panjang teks dan jumlah entri secukupnya agar layout terjaga; jangan menambah fakta dari asumsi.
3. Admin `/admin/profile` hanya untuk ID pemilik. Sediakan edit ID/EN, Save draft, Preview privat, Publish, dan status unsaved/saving/error. Validasi client dengan TanStack Form + Zod dan validasi server yang sama kuat. Error menyebut field serta bahasa. Seperti Wave 4, cegah Publish/Preview memakai draft lama saat ada perubahan belum disimpan atau request Save sedang berjalan; input tidak boleh hilang saat Save lambat.
4. Endpoint/server function privat memeriksa sesi dan ID pemilik pada server, termasuk baca draft/preview/save/publish. Respons privat `no-store`; pengguna anonim dan akun nonpemilik ditolak. Publish hanya jika kedua bahasa lengkap. Simpan snapshot ID/EN serta field bersama secara atomik. Bila profil belum terbit, halaman publik memakai state yang tidak membocorkan draft.
5. Tambahkan migrasi Drizzle yang bisa dijalankan pada database test kosong dan diulang. Siapkan skrip **opsional** untuk mengisi draft lokal dari fakta terverifikasi; skrip tidak boleh menyentuh `andri_test` tanpa flag test khusus, tidak membuat akun, dan tidak otomatis publish. Lebih sederhana jika draft dapat diisi manual lewat admin; jangan membuat seed hanya karena data contoh tampak perlu.

## Halaman publik dan slicing

1. Beranda lokal `/{locale}` memuat hero Andri, Selected Work dari proyek terbit Wave 4, Tentang Andri, pengalaman/pendidikan, current stack, dan penutup kontak. Sediakan halaman profil `/{locale}/about` bila kedalaman konten membutuhkan ruang tersendiri; jangan menduplikasi semua paragraf di beranda dan about. Routing utama ID/EN harus konsisten dengan Wave 4.
2. Navigasi memperlihatkan Home, Projects, About, Contact dan switch bahasa. Link kontak benar-benar menuju `mailto:`, LinkedIn, dan GitHub yang diberikan. Jangan menampilkan action tanpa tujuan atau tautan proyek ke URL yang tidak tersedia. Bila belum ada profil terbit, tetap tampilkan identitas dasar yang sudah disetujui dan state konten yang jujur, tanpa membaca draft.
3. Slicing statis terlebih dulu. Gunakan satu grid/tepi konten konsisten, headline yang dapat membungkus dalam kedua bahasa, label editorial kecil, tipografi isi nyaman dibaca, serta kartu proyek dengan konten asli terbit. Jangan menyalin logo, foto, copy, atau layout KAJO secara identik. Tambahkan font hanya jika lisensi, karakter Indonesia/Inggris, dan performanya jelas; fallback harus tetap rapi.
4. Review browser pada 1440, 1024, 768, 390, dan 320 piksel; ambil screenshot desktop dan mobile untuk audit mandor. Periksa horizontal overflow, clipping judul, urutan baca, kontras, fokus keyboard, skip link, label/heading, dan target sentuh. Tidak perlu motion atau gate motion skill pada wave ini; pemeriksaan visual serta aksesibilitas yang tidak bergantung pada motion tetap wajib.

## Tes dan bukti selesai

- Playwright API/E2E memakai `andri_test`: anonim/nonpemilik tidak bisa membaca draft/preview atau mengubah profil; pemilik menyimpan ID/EN dan reload; preview privat menampilkan draft; publish menampilkan kedua bahasa; edit draft berikutnya tidak mengubah halaman publik sampai publish ulang; URL kontak tervalidasi; publish gagal dengan field/bahasa tidak lengkap.
- Uji Save yang ditunda agar edit tidak hilang dan Publish tidak memakai snapshot lama. Uji tidak ada draft di HTML, respons publik, maupun bundle client. Kontak atau entri yang kosong disembunyikan tanpa layout rusak. Halaman proyek publik lama tetap lulus regresi.
- Screenshot review desktop/mobile untuk keadaan profil terbit, tanpa proyek, dan bila relevan dengan satu proyek sintetis pada **database test saja**. Bandingkan dengan [brief desain KAJO](./portfolio-design-brief.md); tulis temuan dan keputusan yang diterapkan, bukan hanya mengklaim “mirip”.
- Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, migrasi scratch test, `bun run test:api` serta tes E2E baru, dan `git diff --check`. Laporkan file berubah, hasil tes, screenshot, git diff/status, serta hal yang belum memiliki aset/izin. Jangan commit atau push; mandor mengaudit dan membuat commit jika lulus.

## Prompt siap kirim untuk tukang

```text
Kerjakan Wave 5 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/portfolio-master-plan.md, docs/agents/portfolio-content-brief.md, docs/agents/portfolio-design-brief.md, docs/agents/portfolio-architecture.md, docs/agents/coding-standards.md, dan docs/agents/wave-5-handoff.md. Gunakan skill desain frontend proyek dengan keputusan Andri sebagai prioritas: dasar editorial terang, konten terverifikasi, dan motion ditunda. Implementasikan profil terstruktur dua bahasa dengan admin privat, draft/preview/publish dan snapshot terbit; lalu slicing beranda editorial dan profil responsif sesuai handoff. Jangan mengarang proyek, klaim, metrik, atau aset. Ikuti tes, screenshot, dan laporan serah terima pada handoff. Jangan commit/push; mandor akan audit dan commit setelah lulus.
```

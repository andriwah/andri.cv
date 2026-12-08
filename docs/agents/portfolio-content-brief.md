# Brief konten portfolio Andri Wahyudi

Status: keputusan dan copy draf; mulai dari [rencana induk](./portfolio-master-plan.md) untuk status terkini sebelum implementasi.
Tanggal: 1 Desember 2026.
Sumber fakta: CV dan pembaruan langsung dari Andri pada percakapan ini; tautan belum diuji.

> **Status implementasi 8 Desember 2026:** keputusan konten di bawah tetap menjadi sumber fakta personal, tetapi beberapa keputusan produk lama sudah digantikan. Pendidikan sudah dihapus dari beranda/CMS; field `stack` dan `fullStackSince` diganti Tech Stack 4 kategori dan Experience CMS. Hero/logo/peta/dua gambar/About/Projects description/Contact buttons/Project links sudah diimplementasikan. Jurnal baru empty state; 404 dan copy audit selesai. Motion belum diimplementasikan. Status kode terbaru ada di [inventaris project](./project-inventory.md); jangan memakai bagian lama yang bertentangan tanpa cek inventaris.

## Tujuan dan arah

Portfolio personal untuk memperkenalkan Andri sebagai Software Engineer, menunjukkan proyek, pekerjaan saat ini, profil, pendidikan, dan teknologi yang sedang digunakan. Situs memiliki portfolio, detail proyek, dua bahasa, dan admin custom khusus Andri. Framework TanStack Start, PostgreSQL, Drizzle ORM/Kit, Better Auth, Bun, dan storage filesystem telah disepakati. Fokus pengerjaan lokal dengan target VPS di kemudian hari. Bahasa utama, metode login, desain final, serta konten proyek masih perlu diputuskan.

Arah visual: editorial/magazine, merujuk Rolling Stone, Thrasher, dan KAJO. Tautan KAJO tersedia dan sudah diperiksa; detail desainnya ada pada brief desain. Konten faktual milik Andri mengungguli default skill, termasuk aturan kontak contoh.

Observasi dan usulan penerapan KAJO ada di [brief desain portfolio](./portfolio-design-brief.md).

## Keputusan konten yang direkomendasikan

- Gunakan `Software Engineer` sebagai identitas utama dan `Full Stack · React / LoopBack / MongoDB` sebagai penjelas keahlian saat ini.
- Pisahkan identitas portfolio dari jabatan resmi perusahaan. Jabatan saat ini dikonfirmasi sebagai `Officer Software Engineer - Enterprise` (ejaan dinormalisasi dari pesan Andri). Masih di PT JAGA / Assist.id. Cakupan kerja full stack dimulai November 2026; tanggal mulai jabatan resmi ini belum dikonfirmasi.
- Tonjolkan kontribusi pada aplikasi klinik dan rumah sakit. Sesuai preferensi Andri, hilangkan jumlah klien dari copy publik; jelaskan pekerjaan dan tanggung jawab secara konkret.
- Pertahankan rumusan `3+ tahun` dari CV untuk draf; jangan membuat counter pengalaman yang menganggap semua periode sebagai pekerjaan full stack.
- Sajikan current stack terpisah dari teknologi yang pernah dipakai. Hanya React, LoopBack, dan MongoDB yang secara eksplisit dikonfirmasi sebagai stack sekarang.
- Susun dua atau tiga cerita proyek yang kuat jika bahan tersedia. Saat ini hanya KostHub yang teridentifikasi sebagai proyek bernama; pekerjaan healthcare perlu diurai menjadi kasus nyata yang boleh dipublikasikan.

## Draf copy

### Hero — Indonesia

Koreksi 5 Desember 2026: pada hero Home, lokasi kota pada contoh copy di bawah diganti badge di atas SVG peta: bendera Indonesia + `Software Engineer · Indonesia`. Kota `Pekanbaru` tetap merupakan data profil yang terverifikasi dan boleh dipakai di About, tetapi tidak tampil sebagai eyebrow hero. Keputusan visual dan CMS mengikuti [Wave 10](./wave-10-handoff.md).

ANDRI WAHYUDI

Software Engineer

Saya membangun aplikasi web untuk kebutuhan operasional nyata, dengan pengalaman di sistem klinik dan rumah sakit. Saat ini saya bekerja full stack menggunakan React, LoopBack, dan MongoDB.

Badge di atas peta: 🇮🇩 Software Engineer · Indonesia

CTA: Lihat proyek · Hubungi saya

### Hero — English, jika pasangan bahasa disetujui

ANDRI WAHYUDI

Software Engineer

I build web applications for everyday operations, with experience in clinic and hospital systems. My current full-stack work uses React, LoopBack, and MongoDB.

Badge above the map: 🇮🇩 Software Engineer · Indonesia

CTA: View projects · Get in touch

### Profil singkat — Indonesia

Saya memiliki lebih dari tiga tahun pengalaman membangun aplikasi web responsif dan solusi khusus untuk layanan kesehatan. Di PT JAGA / Assist.id, saya mengembangkan dan memelihara fitur aplikasi klinik dan rumah sakit sesuai kebutuhan operasional, bersama tim produk, desain, dan engineering. Sejak November 2026, pekerjaan saya mencakup pengembangan full stack menggunakan React, LoopBack, dan MongoDB.

Latar pendidikan saya adalah Ilmu Pemerintahan di Universitas Islam Riau. Saya kemudian mengikuti program Full Stack Web Developer di SYNRGY Academy sebelum bekerja di pengembangan aplikasi healthcare.

Catatan editorial: pengalaman 3+ tahun mencakup perjalanan frontend; jangan menyebutnya sebagai 3+ tahun pengalaman full stack.

### Usulan professional summary untuk CV

Software Engineer with 3+ years of experience building responsive web applications and custom healthcare solutions. Currently working across the stack with React, LoopBack, and MongoDB, with a frontend background developing features tailored to clinic and hospital workflows. Collaborates with product, design, and engineering teams to translate operational requirements into maintainable applications.

Jabatan saat ini: `Officer Software Engineer - Enterprise`. Masa kerja di perusahaan: Mei 2023–sekarang. Jangan mengasumsikan jabatan saat ini sudah berlaku sejak Mei 2023; jika riwayat dipecah menjadi beberapa jabatan, konfirmasi tanggal perubahan terlebih dahulu.

## Inventaris fakta dan penempatan

| Konten         | Fakta dari Andri                                                                                                                                                | Penempatan yang disarankan                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Nama           | Andri Wahyudi                                                                                                                                                   | Hero, metadata, footer                                         |
| Lokasi         | Pekanbaru, Riau, Indonesia                                                                                                                                      | Profil atau kontak                                             |
| Pekerjaan      | PT JAGA / Assist.id, Mei 2023–sekarang; jabatan saat ini Officer Software Engineer - Enterprise; full stack sejak November 2026                                 | Pengalaman; tanggal perubahan jabatan masih perlu dikonfirmasi |
| Healthcare     | Pengembangan fitur sesuai kebutuhan klinik dan rumah sakit; RME dan workflow rumah sakit; kontribusi SIM enterprise, laboratorium, accounting add-on tahap awal | Pengalaman dan calon studi kasus                               |
| Kolaborasi     | Grooming PRD, pertimbangan teknis, PO/UI/UX/backend, dukungan onboarding                                                                                        | Cerita kontribusi, bukan daftar soft skill generik             |
| Legacy         | Upgrade dependency aplikasi legacy yang lambat dengan menjaga fungsi yang ada                                                                                   | Calon studi kasus; belum ada angka hasil performa              |
| KostHub.online | Capstone SYNRGY, Full Stack Developer dalam tim, Januari–Februari 2023                                                                                          | Detail proyek; bedakan hasil tim dan kontribusi pribadi        |
| Pendidikan     | Universitas Islam Riau, S1 Ilmu Pemerintahan, 2021; IPK 3,35/4,00                                                                                               | Profil; IPK opsional, lebih relevan di CV                      |
| Pelatihan      | SYNRGY Academy, Full Stack Web Developer, Agustus 2022–Februari 2023                                                                                            | Pendidikan/pelatihan                                           |

### Teknologi

- Current stack terkonfirmasi: React, LoopBack, MongoDB. Versi belum diketahui.
- Pengalaman frontend dari CV: JavaScript, Next.js, Tailwind CSS, HTML/CSS, Redux, TanStack Query, Material UI, Webpack, Bootstrap, responsive design.
- Pengalaman backend/data dari CV: Node.js, Express.js, REST API, Sequelize, PostgreSQL, MongoDB.
- Workflow: Git/GitHub, Figma-to-code, Figma, Agile, ClickUp, Trello, Slack.
- AI tools: Claude, Gemini, Codex. Opsional untuk bagian workflow; jelaskan penggunaan nyata jika ingin ditonjolkan.

Tidak menggunakan persentase penguasaan, skill bar, atau klaim senioritas tanpa dasar. Stack pekerjaan Andri tidak otomatis menentukan stack situs portfolio.

### Kontak yang diberikan

- Email: andriiwah@gmail.com
- Portfolio sebelumnya: andriwah.com
- LinkedIn: https://linkedin.com/in/andri-wahyudi-bb4286242
- GitHub: https://github.com/andriwah
- Telepon tercantum di CV. Rekomendasi: cukup email, LinkedIn, dan GitHub di situs; keputusan menampilkan nomor/WhatsApp menunggu pilihan Andri.

Domain produksi belum dipilih; jangan menganggap nama repo `andri.cv` sebagai domain aktif. Unduhan CV baru ditampilkan setelah file final tersedia.

## Bahan yang perlu dilengkapi

1. Tanggal mulai jabatan Officer Software Engineer - Enterprise, hanya jika riwayat jabatan akan dipisahkan. Awal kerja full stack sudah dikonfirmasi: November 2026.
2. Detail migrasi nomor antrean: alasan pemindahan, kontribusi pribadi versus tim, cara memakai MongoDB, tantangan, status deployment, dan hasil terukur jika ada.
3. Satu kasus healthcare yang boleh dipublikasikan: batas informasi klien, screenshot aman, kontribusi pribadi, dan hasil. Gunakan data demo untuk tampilan yang berisi informasi pasien; hindari identitas klien jika tidak boleh disebut.
4. KostHub: fungsi produk, fitur yang Andri kerjakan, stack proyek sebenarnya, tautan repo/demo jika tersedia, dan gambar. Nama proyek bukan bukti bahwa domain masih aktif.
5. Pilihan bahasa utama dan pasangan bahasa; rekomendasi untuk dibahas: Indonesia dan Inggris.
6. Admin custom telah dipilih. Pengelola tunggal sudah disepakati: hanya Andri. Konfirmasi anggaran dan hosting; gunakan Drizzle ORM dan Drizzle Kit; tentukan autentikasi serta penyimpanan media.
7. Referensi visual spesifik serta foto profil/aset pribadi yang tersedia.

## Arahan untuk tukang setelah brief disetujui

1. Baca `AGENTS.md` dan skill relevan: `design-taste-frontend` untuk visual, `codebase-design` untuk struktur, `writing-for-agents` untuk handoff. Jalankan review terhadap spesifikasi saat implementasi selesai; skill terpasang tidak berarti semuanya perlu digunakan sekaligus.
2. Gunakan TanStack Start (React), sesuai keputusan Andri. Bangun admin custom sesuai keputusan Andri. Gunakan PostgreSQL. Gunakan Drizzle ORM untuk akses data dan Drizzle Kit untuk migrasi. Finalkan autentikasi, penyimpanan media, hosting, bahasa, dan arah desain sebelum implementasi. Persetujuan framework dan admin custom belum mengizinkan penghapusan kode lama sebelum rencana migrasi siap. Mandor hanya menyusun Markdown; tukang mengeksekusi kode setelah spesifikasi siap.
3. Modelkan profil, pekerjaan, pendidikan, current stack, proyek, dan kontak sebagai konten terstruktur. Untuk proyek sediakan judul, ringkasan, periode, peran, kontribusi, konteks, keputusan teknis, hasil, media, dan tautan opsional. Tentukan model translasi setelah bahasa/CMS dipilih.
4. Pisahkan fakta bersama (tanggal, tautan, teknologi) dari teks terjemahan agar tidak berbeda antarbasa. Detail fallback bahasa dan publish flow perlu ditetapkan pada spesifikasi CMS.
5. Susun halaman dari konten yang disetujui. Jika data belum tersedia, catat pada daftar kebutuhan editorial; jangan menerbitkan metrik, testimonial, klien, atau hasil buatan.

## Kriteria siap menjadi spesifikasi implementasi

- Positioning dan copy utama disetujui.
- Jabatan resmi dibedakan jelas dari cakupan kerja full stack.
- Framework TanStack Start dan admin custom sudah disepakati; PostgreSQL juga sudah disepakati; Drizzle ORM dan Drizzle Kit juga disepakati; bahasa, autentikasi, penyimpanan media, dan hosting masih perlu diputuskan.
- Referensi visual sudah dapat diperiksa.
- Minimal satu proyek punya materi dan kontribusi pribadi yang terverifikasi; jumlah proyek mengikuti bahan yang tersedia.
- Kontak publik dan domain tujuan dipilih.

## Kontribusi untuk CV dan calon studi kasus

### Pengganti penyebutan jumlah klien

Indonesia:

> Mengembangkan dan memelihara fitur aplikasi klinik dan rumah sakit sesuai kebutuhan operasional, berkolaborasi dengan tim produk, desain, dan engineering.

English:

> Develop and maintain application features tailored to clinic and hospital workflows, collaborating with product, design, and engineering teams.

### Migrasi logika nomor antrean pasien

Fakta dari Andri: penanganan nomor antrean yang sebelumnya dilakukan di frontend telah dipindahkan sepenuhnya ke backend, mencakup alur pasien umum, BPJS, dan VClaim. Konteks current stack adalah React, LoopBack, dan MongoDB; rincian implementasi masing-masing teknologi pada fitur ini belum dijelaskan.

Usulan bullet CV dengan atribusi konservatif:

> Berkontribusi dalam migrasi logika nomor antrean pasien dari frontend ke backend untuk alur pasien umum, BPJS, dan VClaim.

English:

> Contributed to migrating patient queue-number logic from the frontend to the backend across general patient, BPJS, and VClaim workflows.

Usulan judul studi kasus: **Memindahkan logika antrean pasien ke backend**.

Susun cerita berdasarkan kondisi sebelum, kontribusi Andri, keputusan implementasi, dan kondisi sesudah. Hasil yang sudah diketahui adalah lokasi penanganan logika kini di backend. Klaim mengurangi nomor duplikat, meningkatkan performa, menjamin konsistensi, atau menangani concurrency membutuhkan bukti tambahan. Jangan menyebut Andri sebagai pemilik tunggal migrasi atau mengklaim integrasi langsung API BPJS/VClaim sebelum cakupannya dikonfirmasi.

## Keputusan framework — disetujui 1 Desember 2026

Andri memilih **TanStack Start dengan React** untuk rewrite portfolio. Keputusan ini menggantikan rekomendasi awal React Router Framework Mode sebagai framework utama. React Router Framework Mode, Next.js, dan Astro bukan stack yang dipilih untuk implementasi ini.

TanStack Start mendukung server routes untuk endpoint HTTP dan server functions untuk operasi backend aplikasi. Backend terpisah tidak wajib untuk scope portfolio, dan admin custom akan memakai backend aplikasi yang sama sesuai keputusan berikutnya di bawah.

Referensi untuk tukang:

- https://tanstack.com/start/latest/docs/framework/react/overview
- https://tanstack.com/start/latest/docs/framework/react/guide/server-routes
- https://tanstack.com/start/latest/docs/framework/react/guide/server-functions

Rekomendasi yang belum merupakan keputusan pengguna: gunakan TypeScript. Keputusan terbaru Andri adalah admin custom; rekomendasi sebelumnya untuk memakai CMS siap pakai sudah digantikan. MongoDB dan LoopBack adalah current stack pekerjaan Andri, bukan persetujuan untuk menjadikannya database/backend portfolio.

Sebelum instalasi, tukang memverifikasi versi framework, runtime, dan adapter hosting yang kompatibel, lalu mengunci dependency. Jangan menyamakan TanStack Start dengan TanStack Query atau memasang Query tanpa kebutuhan pengelolaan data client yang jelas.

## Keputusan admin — disetujui 1 Desember 2026

Andri memilih membangun **admin custom**, bukan menggunakan CMS siap pakai. Portfolio publik dan admin berada dalam proyek TanStack Start yang sama. Ini adalah arahan perencanaan; mandor tetap hanya mengubah dokumen Markdown.

### Rekomendasi scope versi pertama

Scope berikut merupakan usulan mandor untuk difinalkan sebelum implementasi:

- Satu pemilik/admin, hanya Andri, tanpa registrasi publik atau pengelolaan banyak role (sudah disepakati).
- Login, logout, dan pemulihan akses melalui mekanisme autentikasi yang dipilih. Gunakan solusi autentikasi terpelihara; hindari merancang kriptografi atau sistem password sendiri.
- Editor profil: ringkasan, pekerjaan saat ini, pengalaman, pendidikan, current stack, dan kontak publik.
- Pengelolaan proyek: buat, ubah, hapus dengan konfirmasi, urutkan, dan tandai sebagai pilihan; detail proyek mengikuti model pada brief ini.
- Pengelolaan dua bahasa dengan penanda kelengkapan terjemahan. Pasangan bahasa dan kebijakan fallback masih perlu disepakati.
- Upload/pilih/ganti gambar, alt text per bahasa, dan unggah CV. File tersimpan persisten di layanan media/storage yang dipilih.
- Draft, preview privat, publish, dan unpublish proyek. Untuk proyek yang sudah terbit, penyimpanan draft tidak mengubah versi publik sampai publish.
- Pengaturan SEO dasar: judul, deskripsi, dan gambar berbagi; scope per halaman ditentukan pada spesifikasi.

### Perilaku wajib dalam spesifikasi tukang

- Setiap operasi baca/tulis privat memeriksa otorisasi di server, termasuk upload dan preview. Menyembunyikan halaman admin di browser tidak cukup.
- Halaman publik hanya membaca versi konten yang dipublikasikan. Draft tidak masuk sitemap, metadata publik, atau respons endpoint publik.
- Validasi data dilakukan di server; batasi jenis/ukuran upload serta tangani konten editor agar tidak mengeksekusi script pengguna.
- Tampilkan status simpan/publish dan error secara jelas. Simpan gagal tidak boleh terlihat berhasil atau menghapus input pengguna.
- Pilih format editor (misalnya Markdown atau rich text terstruktur) sebelum membangun rendering, agar format penyimpanan dan tampilan konsisten.
- Tentukan strategi backup dan pemulihan database/media sebelum peluncuran.

### Kriteria verifikasi admin

1. Pengunjung tanpa sesi tidak dapat membaca draft atau mengubah konten melalui endpoint langsung.
2. Admin dapat memperbarui konten, mengunggah media, dan melihat hasil setelah reload tanpa kehilangan data.
3. Perubahan draft proyek yang sudah terbit belum terlihat publik sampai dipublikasikan; unpublish menghapusnya dari daftar publik dan menutup detail publik.
4. Kedua bahasa mengikuti aturan kelengkapan dan fallback yang disepakati.
5. Upload tidak valid, sesi kedaluwarsa, dan kegagalan penyimpanan memberi respons yang jelas tanpa keberhasilan palsu.

Database telah dipilih: PostgreSQL. Drizzle ORM dan Drizzle Kit dipilih. Provider autentikasi, storage, dan hosting belum dipilih. Jangan menyimpulkan MongoDB telah disetujui hanya karena dipakai Andri di pekerjaan saat ini.

## Keputusan urutan motion dan efek — 1 Desember 2026

Andri menginginkan motion dan efek visual yang halus, tidak berlebihan. Brief rinci dan implementasinya dilakukan paling akhir, setelah pekerjaan utama selesai. Jenis efek dan library animasi belum diputuskan; Motion sebelumnya merupakan rekomendasi, bukan kewajiban instalasi.

### Urutan pekerjaan untuk tukang

1. Selesaikan fondasi aplikasi, konten, desain statis, dan slicing responsif.
2. Selesaikan backend, admin custom, autentikasi, media, dan alur publikasi sesuai spesifikasi yang nanti disepakati.
3. Verifikasi fungsi, kedua bahasa, aksesibilitas dasar, SEO, dan tampilan lintas ukuran layar. Konten harus terbaca dan seluruh kontrol bisa dipakai tanpa animasi.
4. Setelah tahap tersebut selesai, mandor dan Andri menyusun brief motion tersendiri: elemen yang dianimasikan, tujuan efek, pemicu, durasi, perilaku mobile, dan reduced motion.
5. Tukang baru menerapkan efek yang disepakati, lalu memeriksa kembali performa, keterbacaan, aksesibilitas, dan fungsi.

Pada tahap awal, tetap sediakan state hover, focus, active, loading, dan error yang jelas. Efek dekoratif, animasi entrance, dan transisi kompleks ditunda; jangan menyembunyikan konten untuk menunggu animasi yang belum dibuat.

Arahan pengguna ini mengungguli default skill desain yang mewajibkan motion sejak awal. Catat pemeriksaan khusus motion sebagai ditunda secara sengaja sampai tahap akhir, bukan mengklaim pemeriksaan itu sudah lulus. Jangan menambahkan efek scroll, parallax, atau efek lain sebelum brief motion disepakati.

## Keputusan database — disetujui 1 Desember 2026

Andri memilih **PostgreSQL**. Provider dan versi yang kompatibel dengan hosting belum diputuskan. Akses data menggunakan Drizzle ORM, dengan Drizzle Kit untuk migrasi. Database diakses melalui kode server TanStack Start; credential database tidak dikirim ke browser.

Keputusan disepakati: **Drizzle ORM + Drizzle Kit**. ORM membantu query bertipe dan definisi schema; Kit dipakai untuk menghasilkan serta menjalankan migrasi. ORM bukan kebutuhan wajib framework dan bukan pengganti validasi input, otorisasi, atau desain data. Keduanya disetujui Andri pada 1 Desember 2026.

Tukang nantinya menyimpan migrasi dalam version control, meninjau SQL sebelum diterapkan, serta memakai alur migrasi terkontrol untuk produksi. Perubahan schema yang menghapus data memerlukan rencana pemulihan. Database dan ORM tidak boleh dipilih ulang hanya karena template framework menggunakan default berbeda.

Referensi rekomendasi: https://orm.drizzle.team/docs/overview dan https://orm.drizzle.team/docs/migrations.

## Keputusan testing — disetujui 1 Desember 2026

Andri memilih testing E2E menggunakan **Playwright**, dengan dukungan **Playwright MCP** untuk pemeriksaan interaktif oleh agent. Gunakan Playwright juga untuk pengujian endpoint HTTP melalui API request context. Pengujian API langsung dicatat sebagai tes API, terpisah dari alur E2E browser, meskipun memakai runner yang sama.

### Scope dan peran

- Playwright menjadi satu-satunya framework tes otomatis yang direncanakan. Tidak menambahkan framework unit/component test tanpa kebutuhan baru yang disepakati. Typecheck, lint, dan build tetap menjadi pemeriksaan kualitas, bukan framework tes tambahan.
- Tukang mengeksekusi dan memverifikasi setiap fitur/API yang dibangun. Mandor saat ini hanya membuat Markdown; keputusan tooling testing tidak mengubah scope ini menjadi implementasi atau eksekusi tes oleh mandor.
- Playwright Test menyimpan tes yang dapat diulang di repo dan dijalankan di CI. MCP digunakan untuk eksplorasi, pemeriksaan visual, dan diagnosis; keberhasilan klik melalui MCP tidak menggantikan tes regresi tersimpan.
- Ketersediaan Playwright MCP belum diverifikasi. Tukang harus memeriksa koneksi/tool yang benar-benar tersedia sebelum mengklaim MCP aktif. Jika belum tersedia, dokumentasikan kebutuhan setup; tes Playwright melalui runner tetap dapat dikerjakan. Ikuti permintaan setup MCP dalam scope pekerjaan tooling yang disepakati.

### Matriks minimum per fitur

1. Portfolio: navigasi, detail proyek, pergantian bahasa, tautan yang relevan, halaman tidak ditemukan, serta tampilan mobile dan desktop.
2. Autentikasi: login/logout, akses tanpa sesi, sesi kedaluwarsa, dan penolakan operasi admin melalui endpoint langsung.
3. Konten admin: buat, edit, urutkan, tandai pilihan, hapus, validasi input, serta persistensi setelah reload sesuai fitur yang dibangun.
4. Publikasi: draft privat, preview yang memerlukan akses, publish, perubahan draft tanpa mengubah versi publik, serta unpublish. Pastikan draft tidak bocor lewat daftar/detail/API publik.
5. Bahasa: simpan terjemahan dan periksa aturan kelengkapan/fallback yang nanti disepakati.
6. Media/CV: upload valid dan invalid, persistensi, akses file sesuai kebijakan, serta error penyimpanan yang tidak menampilkan keberhasilan palsu.
7. API: respons sukses, validasi input, otorisasi, resource tidak ditemukan, dan efek data yang benar. Tes berjalan melawan server aplikasi serta database uji; jangan mengganti backend sendiri dengan mock pada alur E2E utama.

Pilih kasus berdasarkan perilaku dan risiko fitur, bukan membuat tes duplikat untuk setiap detail implementasi. Gunakan data uji terisolasi, seed deterministik, cleanup, dan database nonproduksi. Gunakan assertion kondisi yang ditunggu Playwright, bukan jeda tetap. Simpan trace/screenshot untuk kegagalan tanpa membocorkan credential atau konten pribadi.

### Kriteria selesai testing

Setiap pekerjaan tukang menyebutkan skenario yang diuji, tes yang lulus/gagal, dan bagian yang belum diverifikasi. Uji jalur utama serta kegagalan penting sebelum menandai fitur selesai. Jalankan suite regresi yang relevan sebelum handoff. Pemeriksaan motion ditambahkan pada tahap terakhir sesuai keputusan sebelumnya; jangan mengklaim pengujian motion selesai sebelum tahap tersebut.

## Struktur proyek — disetujui 1 Desember 2026

Andri menyetujui struktur berbasis modul dengan routes tipis, kode server terpisah, dan folder bersama dibuat sesuai kebutuhan. Aturan lengkap, struktur target, dan kriteria implementasi ada di [arsitektur portfolio](./portfolio-architecture.md). Mulai tanpa Zustand/Redux dan tanpa folder stores. Dokumen arsitektur menjadi sumber utama untuk aturan penempatan kode.

## Keputusan akses CMS/admin — disetujui 1 Desember 2026

CMS/admin privat dan hanya dapat digunakan oleh **Andri**. Ini berarti akses melalui akun pemilik yang terautentikasi dan terotorisasi; bukan berarti URL admin harus dirahasiakan atau memakai jaringan privat. Provider login dan metode pemulihan belum dipilih.

### Arahan implementasi

- Sediakan tepat satu identitas pemilik yang diizinkan, diprovisikan melalui proses setup terkontrol. Jangan memakai pola pengguna pertama yang mendaftar otomatis menjadi admin.
- Tanpa registrasi publik, undangan pengguna, maupun kemampuan membuat admin tambahan dari UI. Login berhasil dari akun lain tetap tidak memberikan akses.
- Periksa sesi dan identitas pemilik di server pada setiap operasi privat: membaca draft, preview, membuat/mengubah/menghapus konten, publish/unpublish, upload media, dan pengaturan situs. Terapkan juga pada endpoint/server functions yang dipanggil langsung.
- Jika nanti memilih OAuth, kaitkan akun dengan identitas provider yang terverifikasi dan stabil. Email kontak publik pada CV tidak otomatis menjadi konfigurasi akun pemilik; konfirmasi identitas login saat setup.
- Credential, secret sesi, dan konfigurasi akun pemilik yang sensitif disimpan di konfigurasi server, bukan bundle browser atau repo.
- Pengunjung tanpa sesi diarahkan ke login saat membuka UI admin; operasi privat ditolak tanpa mengirim data. Pengguna terautentikasi selain pemilik tetap ditolak.
- Terapkan cookie sesi dan proteksi request sesuai mekanisme autentikasi/framework yang dipilih. Logout serta sesi kedaluwarsa harus menghentikan akses privat.
- Admin/login/preview memakai noindex dan tidak masuk sitemap. Ini pelengkap SEO; autentikasi serta otorisasi server tetap menjadi kontrol akses sebenarnya.
- Respons privat tidak boleh masuk cache publik. Media untuk draft/preview harus mengikuti kebijakan akses privat; URL yang sulit ditebak saja tidak cukup sebagai kontrol akses.
- Tentukan prosedur pemulihan akses pemilik sebelum peluncuran, tanpa membuka jalur registrasi publik.

### Kriteria Playwright

1. Tanpa sesi: halaman admin meminta login dan seluruh operasi privat menolak akses, termasuk endpoint langsung serta preview/media privat.
2. Akun pemilik: login, edit, preview, dan publish bekerja sesuai haknya.
3. Akun nonpemilik: ditolak walaupun autentikasinya valid. Gunakan identitas uji terkontrol sesuai provider yang dipilih; jangan mengendurkan pemeriksaan pemilik pada produksi untuk tes.
4. Logout atau sesi kedaluwarsa: request privat berikutnya ditolak.
5. Pengunjung tetap bisa membaca konten terbit, tetapi tidak menerima draft melalui HTML, API, cache, sitemap, atau file privat.

Keputusan ini menggantikan asumsi admin satu pengguna pada scope awal menjadi persyaratan wajib. Pengujian menggunakan akun dan database uji; jangan menaruh credential asli dalam fixture atau laporan.

## Keputusan tooling proyek — Bun, 1 Desember 2026

Andri meminta inisialisasi proyek menggunakan **Bun**. Gunakan Bun secara konsisten untuk instalasi dependency dan menjalankan script pengembangan. Keputusan ini belum menetapkan Bun sebagai runtime server produksi; verifikasi dukungan framework, driver database, autentikasi, Playwright, dan adapter hosting sebelum menetapkan runtime deployment.

Arahan untuk tukang:

- Gunakan alur scaffold TanStack Start yang mendukung Bun menurut dokumentasi versi yang dipilih. Scaffold di lokasi sementara atau checkout terisolasi jika diperlukan agar tidak menimpa repo lama dan tooling agent.
- Simpan lockfile Bun hasil tool dalam version control. Pada migrasi package manager, gantikan lockfile pnpm lama hanya setelah dependency serta script berhasil diverifikasi; target akhirnya satu lockfile package manager untuk aplikasi.
- Catat versi Bun yang dipakai dan gunakan versi yang konsisten pada pengembangan serta CI. Instalasi CI menggunakan lockfile secara frozen.
- Tetap gunakan Playwright sebagai runner E2E/API; keputusan Bun tidak menambahkan Bun test sebagai framework testing lain. Gunakan runtime yang didukung Playwright untuk eksekusi tes dan laporkan jika ada batas kompatibilitas.
- Pertahankan wrapper `scripts/rtk`, `scripts/te`, dan konfigurasi tooling yang sudah ada. Penggunaan Bun tidak menghapus kebutuhan Python atau tool lain yang dipakai wrapper tersebut.
- Verifikasi instalasi dari lockfile, dev server, typecheck, lint, build, migrasi database uji, serta tes Playwright yang tersedia sebelum menyatakan setup selesai.

Mandor hanya mendokumentasikan keputusan ini. Belum ada inisialisasi, instalasi dependency, penghapusan lockfile, atau perubahan kode aplikasi pada tahap perencanaan.

## Library yang disetujui — 1 Desember 2026

Andri menyetujui rekomendasi library berikut:

| Area                 | Keputusan                                                                |
| -------------------- | ------------------------------------------------------------------------ |
| Styling              | Tailwind CSS + CSS custom                                                |
| Komponen admin       | shadcn/ui; komponen dipilih sesuai kebutuhan                             |
| Form                 | TanStack Form                                                            |
| Validasi input       | Zod; validasi server tetap wajib                                         |
| Autentikasi          | Better Auth; otorisasi khusus pemilik tetap diterapkan dalam kode server |
| Editor detail proyek | Tiptap core + StarterKit; hanya fitur open source yang diperlukan        |
| Terjemahan UI        | Paraglide JS                                                             |
| Akses data/migrasi   | Drizzle ORM + Drizzle Kit, keputusan sebelumnya                          |
| Pengujian            | Playwright, keputusan sebelumnya                                         |

Teks UI dikelola melalui Paraglide, sedangkan terjemahan konten profil/proyek disimpan di PostgreSQL. Bahasa utama dan pasangan bahasa masih perlu dikonfirmasi. Better Auth sudah dipilih sebagai library; provider/metode login dan pemulihan akun belum dipilih. Tiptap tidak berarti semua extension atau layanan cloud-nya ikut disetujui.

Gunakan versi stabil yang kompatibel satu sama lain dan kunci melalui lockfile Bun. Tukang memverifikasi adapter TanStack Start/Better Auth/Drizzle dan rendering editor pada SSR sebelum memperluas implementasi. Jangan mengambil alpha/RC hanya karena ditampilkan oleh dokumentasi terbaru.

Axios, Express, Redux/Zustand, dan TanStack Query belum diperlukan pada scope awal. SDK storage menunggu keputusan provider. Motion dan efek tetap dibahas serta dikerjakan terakhir; persetujuan daftar library ini tidak memajukan tahap tersebut.

## Insight tambahan mandor — usulan untuk difinalkan

1. **Admin mengedit isi, bukan menjadi page builder.** Gunakan field terstruktur untuk hero/profil, pengalaman, pendidikan, teknologi, dan metadata proyek. Batasi Tiptap pada narasi detail proyek. Layout editorial tetap dikendalikan kode agar pembaruan konten tidak mengubah sistem desain secara tidak sengaja.
2. **Buktikan satu alur lengkap sebelum memperluas fitur.** Mulai dari akun pemilik, satu proyek uji, edit/simpan draft, preview privat, publish, lalu baca di halaman publik. Verifikasi dengan Playwright pada database uji. Alur ini menguji integrasi framework, auth, editor, database, dan publikasi sejak awal.
3. **Terapkan versi draft dan versi terbit secara eksplisit.** Satu status draft/published saja tidak cukup jika perubahan pada proyek terbit harus tetap privat sampai publish berikutnya. Spesifikasi data perlu memisahkan konten kerja dari versi publik. Mekanisme revision/snapshot ditentukan saat merancang schema; jangan menambahkan histori revisi tanpa batas pada MVP.
4. **Gunakan ID stabil dan perlakukan slug sebagai alamat.** Setelah proyek terbit, perubahan slug membutuhkan redirect dari URL lama agar tautan yang sudah dibagikan tetap berfungsi. Simpan aturan per bahasa dan uji redirect yang relevan.
5. **Pisahkan lingkungan development/test dari produksi.** Jangan jalankan seed atau tes CRUD terhadap database produksi. Rencanakan backup beserta uji restore sebelum peluncuran; keberadaan backup saja tidak membuktikan data dapat dipulihkan.
6. **Tetapkan tampilan saat konten tidak lengkap.** Field opsional yang kosong disembunyikan dengan layout yang tetap rapi; konten wajib yang belum lengkap menghalangi publish sesuai aturan. Tentukan kebijakan publikasi per bahasa sebelum mengimplementasikan fallback.

Usulan ini belum merupakan persetujuan untuk fitur baru di luar scope. Prioritaskan alur konten dan kualitas hasil, bukan tambahan dependency atau dashboard analytics yang belum dibutuhkan.

## Keputusan lingkungan dan storage — 1 Desember 2026

Andri menetapkan fokus implementasi dan verifikasi **di lokal terlebih dahulu**. Target hosting nanti adalah VPS yang akan dibeli Andri. Gambar dan CV disimpan di filesystem lokal saat development, kemudian disk persisten VPS pada deployment awal. Tidak perlu layanan object storage atau SDK cloud untuk scope sekarang.

Keputusan ini memperjelas bagian sebelumnya yang menyebut hosting/storage belum dipilih: targetnya VPS dan filesystem. Spesifikasi VPS, domain produksi, runtime deployment, lokasi database produksi, serta setup operasional belum ditentukan. Jangan membeli, provisioning, atau deploy sebelum tahap deployment diminta.

### Arahan storage untuk tukang

- Implementasikan adapter filesystem di `src/integrations/`, dengan aturan upload serta metadata pada modul media. Gunakan interface kecil yang mengikuti operasi nyata; tidak perlu membuat adapter cloud sekarang.
- Root storage ditentukan melalui konfigurasi server, misalnya `UPLOAD_DIR`. Di lokal gunakan direktori runtime yang diabaikan Git; di VPS gunakan direktori persisten di luar checkout, folder build, dan direktori release. Jika nanti memakai container, petakan ke volume persisten.
- Jangan menyimpan upload admin ke `src/assets/` atau `public/`. Folder tersebut tetap untuk aset bawaan aplikasi.
- Simpan storage key relatif yang stabil dan metadata file di PostgreSQL. Jangan menyimpan path absolut mesin atau hostname localhost sebagai identitas file permanen.
- Akses file melalui alur penyajian media yang memeriksa status publikasi/hak akses. Draft/preview privat tidak boleh terekspos karena seluruh direktori upload dipetakan sebagai static directory publik.
- Validasi jenis/ukuran file di server, gunakan nama file yang dibuat aplikasi, dan cegah input pengguna menentukan path filesystem. Ukuran maksimum serta format yang diizinkan ditetapkan pada spesifikasi media.
- Operasi gagal tidak boleh meninggalkan referensi database ke file yang tidak tersedia. Definisikan cleanup file yatim dan aturan penghapusan file yang masih direferensikan oleh konten terbit.
- Sediakan konfigurasi root storage terpisah untuk tes. Playwright tidak boleh menghapus upload pribadi development atau data produksi.

### Tahap lokal

Jalankan aplikasi, PostgreSQL development/test, editor, serta adapter filesystem di lingkungan lokal. Mekanisme menjalankan PostgreSQL (instalasi lokal atau Docker Compose) belum ditentukan. Gunakan data uji untuk membuktikan upload, reload, preview privat, publish, unpublish, dan penghapusan sesuai aturan.

Penerimaan storage lokal: file bertahan setelah aplikasi restart; konten terbit dapat diakses pengunjung; file privat menolak akses tanpa sesi pemilik; input path berbahaya dan upload tidak valid ditolak; tes tidak memengaruhi file di luar root storage tes.

### Saat menuju VPS

Rencanakan pemindahan database dan direktori upload bersama agar storage key tetap cocok. Backup mencakup keduanya, beserta prosedur restore. Tentukan permission filesystem, kapasitas disk, HTTPS, dan cara menjalankan aplikasi saat tahap deployment. Implementasi lokal tidak boleh diklaim sudah memverifikasi perilaku produksi VPS.

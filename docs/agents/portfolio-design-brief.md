# Brief desain portfolio Andri — referensi KAJO

Status: usulan arah visual untuk ditinjau Andri sebelum slicing. Dibuat 2 Desember 2026.

> **Status implementasi 8 Desember 2026:** sistem visual editorial sudah diterapkan pada Home (Hero, About, Projects, Tech Stack, Experience, Contact, footer), Projects index/detail, Jurnal empty state, dan 404. Logo/peta/gambar/About/Tech Stack/Experience/Contact buttons sudah CMS. Skill GSAP resmi sudah dipasang untuk ide/eksekusi motion, tetapi motion belum diimplementasikan dan dependency GSAP belum ditambahkan. Catatan “belum diimplementasikan” di bawah adalah sejarah; status kode terbaru ada di [inventaris project](./project-inventory.md).

## Pembaruan brief 5 Desember 2026 — identitas template

Koreksi visual terbaru Andri: peta Indonesia tetap SVG dekoratif. **Di atas peta ada badge UI terpisah** dengan bendera Indonesia dan teks `Software Engineer · Indonesia` (padanan bahasa Indonesia/Inggris tetap memakai identitas publik ini). Pada hero Home, hapus label `Pekanbaru, Indonesia`; lokasi rinci tidak dihapus dari profil/About. Badge ini mengikuti data CMS agar pemilik template dapat mengubah peran dan negara. Lihat kontrak [Wave 10](../archive/agents-legacy/wave-10-handoff.md).

Keputusan terbaru Andri mengungguli usulan lama di bawah. Header publik tidak lagi memakai wordmark dan jabatan yang ditulis permanen di kode. **Logo header memiliki pilihan Teks atau Gambar di CMS**: pemilik dapat menulis teks logo atau mengunggah gambar logo, lalu memilih mode yang ditampilkan. Dengan begitu orang yang meng-clone portfolio ini dapat mengganti identitas situs tanpa mengedit source. Logo yang diterbitkan harus muncul konsisten pada halaman publik ID/EN; aset gambar draft tetap privat. `ANDRI` adalah contoh teks/logo milik Andri, bukan nilai wajib template.

Desain logo perlu terbaca pada mode terang dan gelap. Rekomendasi mandor: jika mode Gambar dipilih tetapi gambar belum tersedia, tampilkan teks logo CMS agar header tetap jelas; teks logo tidak memuat jabatan. Jumlah varian upload (satu logo adaptif atau dua varian tema), format yang diterima, dan perilaku bila teks juga kosong akan diputuskan saat grooming implementasi. Pilihan logo CMS memerlukan perubahan model data, media, editor admin, publikasi, tampilan header, dan tes; perubahan ini belum diimplementasikan.

Arah visual lain yang baru disampaikan: referensi desktop berupa tipografi display sangat besar dan dua gambar berdampingan; referensi tablet/ponsel berupa menu burger; navigasi yang diinginkan Home, About, Project, Jurnal, dan Let’s Talk menuju email; mode gelap; dua gambar yang dapat diunggah; serta SVG peta Indonesia dari lampiran di sisi heading besar yang kontennya diatur CMS. Kata `SERVICE` pada screenshot adalah contoh bentuk tipografi, bukan copy tetap atau field yang sudah ada pada CMS saat ini. Model Jurnal masih perlu grooming bersama Andri. Motion tetap menunggu brief/wave terpisah.

Keputusan lanjutan Andri: komposisi heading besar, SVG, dan dua gambar berada pada **section pertama Home**. Pada ponsel, SVG tampil kecil **di atas heading besar**; pada desktop SVG berada di sisinya. Model Jurnal dan field CMS untuk heading display masih perlu grooming. Lihat [wireframe awal](../archive/agents-legacy/portfolio-visual-wireframe-2026-12-05.md).

Referensi yang diperiksa: [KAJO — Portfolio & Agency Website Design (Community)](https://www.figma.com/design/pxo7kcLoWKk24ydqRFrgbA/Kajo---Portfolio---Agency-Website-Design--Community-?node-id=0-1). Inspeksi dilakukan melalui kanvas Figma pada zoom rendah dan menengah. Detail font, token warna, ukuran, dan perilaku interaksi belum diinspeksi sebagai nilai pasti. Rolling Stone dan Thrasher masih referensi arah verbal dari Andri, belum diperiksa halaman spesifiknya.

## Yang terlihat pada KAJO

- Ada varian halaman terang dan gelap dalam satu keluarga desain.
- Tipografi display hitam/putih, sangat besar, kapital, padat, dan menjadi penanda utama bagian seperti `PROJECTS`.
- Label kecil bernuansa editorial/italic di atas judul bagian, dengan penomoran kecil pada sisi berlawanan.
- Bagian selected work memakai grid dua kolom dengan gambar proyek besar; judul/identitas proyek muncul pada visual, sedangkan metadata dan tahun di bawahnya.
- Bagian profil menggunakan komposisi foto dan teks yang tidak simetris, lalu diikuti blok logo/identitas klien pada desain agency.
- Banyak ruang putih dan garis pemisah sederhana; kontras hitam-putih lebih dominan daripada dekorasi.

## Terjemahan untuk Andri

Portfolio ini milik seorang Software Engineer, bukan studio kreatif. Gunakan bahasa visual editorial KAJO untuk memperkuat cerita tentang pekerjaan engineering. Judul, gambar, dan isi harus berasal dari karya serta profil Andri yang sudah diverifikasi.

### Sistem visual yang direkomendasikan

- Dasar terang: putih hangat atau off-white, teks hampir hitam, aksen tunggal yang nanti dipilih. Bagian gelap boleh dipakai sebagai jeda visual yang bermakna, misalnya hero atau penutup.
- Satu keluarga font display tebal dan condensed untuk headline besar, dipasangkan dengan sans yang tenang untuk isi. Label editorial kecil boleh memakai italic/serif sebagai aksen terbatas. Font final dipilih setelah diuji dengan copy Indonesia dan Inggris.
- Grid editorial yang rapi: tepi konten konsisten, ruang kosong luas, dan ritme garis pemisah. Varian desktop boleh asimetris; versi ponsel menumpuk dengan urutan baca jelas.
- Gunakan gambar nyata: screenshot produk yang aman dipublikasikan, mockup hasil kerja sendiri, foto Andri jika tersedia. Proyek tanpa aset kuat memakai komposisi tipografi dan diagram yang jujur; jangan memakai gambar stok sebagai bukti proyek.
- Kartu proyek menampilkan nama, peran, kategori/konteks, tahun atau periode, serta pratinjau visual. Detail proyek menjelaskan masalah, peran Andri, keputusan teknis, dan hasil yang benar-benar diketahui.

### Susunan halaman publik

1. **Hero:** nama Andri dan `Software Engineer` menjadi fokus; kalimat pendek tentang aplikasi operasional/healthcare, current stack, lokasi, dan CTA proyek/kontak. Jangan memakai headline agency KAJO.
2. **Selected work:** judul display besar, label kecil, grid proyek. Mulai dari proyek yang materi dan izin publikasinya sudah siap. Jumlah kartu mengikuti karya nyata, bukan target visual template.
3. **Tentang Andri:** foto bila tersedia, narasi singkat, pekerjaan sekarang, pengalaman, pendidikan, dan perkembangan frontend ke full stack.
4. **Current stack:** React, LoopBack, MongoDB sebagai pekerjaan saat ini; pengalaman teknologi lain disajikan terpisah dan lebih ringkas.
5. **Kontak/penutup:** ajakan jelas dengan email, LinkedIn, GitHub, dan opsi CV setelah file final ada.

Detail proyek memakai struktur artikel editorial, dengan judul kuat, metadata ringkas, visual yang relevan, isi yang nyaman dibaca, dan navigasi ke proyek lain. Admin memakai sistem UI yang lebih tenang dengan shadcn/ui; ia tidak perlu meniru layout majalah secara penuh.

## Slicing dan batas desain

- Implementasikan desain statis dan responsif lebih dulu pada TanStack Start, Tailwind CSS, dan CSS custom. Motion/efek adalah fase terakhir sesuai keputusan Andri.
- Bentuk visual boleh terinspirasi komposisi KAJO, tetapi jangan menyalin copy, logo, aset foto, nama proyek, atau keseluruhan layar secara identik.
- Periksa setidaknya desktop lebar, laptop, tablet, dan ponsel kecil. Headline tidak boleh menutup navigasi atau memaksa horizontal scroll; gambar tetap punya crop yang disengaja.
- Kedua bahasa harus diuji pada headline dan kartu, sebab panjang teks berbeda. Grid tidak boleh bergantung pada panjang satu bahasa.
- Konten CMS mengubah isi, bukan mengatur grid bebas. Tetapkan batas panjang judul/ringkasan atau perilaku layout untuk copy panjang.
- Pastikan urutan heading, kontras, fokus keyboard, dan teks alternatif gambar bekerja sebelum efek ditambahkan.

## Hal yang masih perlu diputuskan bersama Andri

1. Apakah beranda utamanya terang seperti sebagian besar contoh KAJO, atau hero gelap dengan bagian isi terang?
2. Seberapa kuat sentuhan Thrasher: hanya tipografi berani, atau juga tekstur/grain? Rekomendasi mandor: tipografi berani, tanpa grunge berat, agar tetap profesional.
3. Foto profil Andri dan aset proyek yang boleh dipakai, terutama untuk pekerjaan healthcare.
4. Bahasa utama serta warna aksen. Rekomendasi awal: Indonesia/Inggris dengan warna dasar netral; pilih aksen setelah menguji aset nyata.

## Kriteria siap untuk tukang

Andri menyetujui arah terang/gelap, tingkat karakter editorial, font/palet awal, dan prioritas proyek/visual. Tukang lalu membuat satu halaman statis responsif sebagai sampel slicing, membandingkannya secara visual dengan brief ini, dan meminta review desain sebelum memperluas ke seluruh halaman. Motion ditambahkan setelah seluruh aplikasi berfungsi.

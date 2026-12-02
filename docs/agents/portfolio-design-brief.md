# Brief desain portfolio Andri — referensi KAJO

Status: usulan arah visual untuk ditinjau Andri sebelum slicing. Dibuat 2 Desember 2026.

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

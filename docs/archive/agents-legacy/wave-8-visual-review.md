# Wave 8 — review visual dan aksesibilitas

Tanggal: 4 Desember 2026. Branch: `codex/portfolio-rewrite`.

## Ruang lingkup dan bukti

Review manual dilakukan pada beranda, daftar proyek, About, detail proyek, daftar admin, dan editor proyek dalam Bahasa Indonesia serta English pada 1440, 1024, 768, 390, dan 320 piksel. Empty state beranda dan daftar proyek juga diperiksa dalam dua bahasa pada 1440, 390, dan 320 piksel. Tes browser mengukur overflow di kelima lebar; tidak ada halaman yang melebar melebihi viewport.

Screenshot berisi profil dan proyek sintetis untuk test saja. Semuanya berada di `.tools/state/wave-8/screenshots/` yang diabaikan Git; tidak ada data pribadi development atau artefak media test yang ditambahkan ke repository.

- [Beranda ID, 320 px](../../.tools/state/wave-8/screenshots/public-home-id-320.png) · [Beranda EN, 1440 px](../../.tools/state/wave-8/screenshots/public-home-en-1440.png)
- [Daftar proyek ID, 320 px](../../.tools/state/wave-8/screenshots/public-projects-id-320.png) · [Daftar proyek EN, 1024 px](../../.tools/state/wave-8/screenshots/public-projects-en-1024.png)
- [About ID, 390 px](../../.tools/state/wave-8/screenshots/public-about-id-390.png) · [About EN, 768 px](../../.tools/state/wave-8/screenshots/public-about-en-768.png)
- [Detail ID, 1440 px](../../.tools/state/wave-8/screenshots/public-detail-id-1440.png) · [Detail EN, 320 px](../../.tools/state/wave-8/screenshots/public-detail-en-320.png)
- [Empty home ID, 320 px](../../.tools/state/wave-8/screenshots/public-empty-home-id-320.png) · [Empty projects EN, 390 px](../../.tools/state/wave-8/screenshots/public-empty-projects-en-390.png)
- [Admin list ID, 320 px](../../.tools/state/wave-8/screenshots/admin-project-list-id-320.png) · [Admin editor EN, 320 px](../../.tools/state/wave-8/screenshots/admin-project-editor-en-320.png)

Matriks lengkap: `public-{home,projects,about,detail}-{id,en}-{1440,1024,768,390,320}.png`, `public-empty-{home,projects}-{id,en}-{1440,390,320}.png`, dan `admin-project-{list,editor}-{id,en}-{1440,1024,768,390,320}.png`.

## Temuan dan perbaikan

- Pada 390 dan 320 px, navigasi membungkus ke baris berikutnya tanpa tabrakan; switch ID/EN tetap punya area sentuh 44 × 44 px. Tautan navbar publik, wordmark, dan tombol kembali ke atas juga diberi tinggi minimum 44 px. Tombol kembali kini punya nama aksesibel sesuai bahasa.
- Pada lebar tablet dan desktop, struktur editorial tetap terbaca. Di ponsel, daftar proyek, halaman About, detail, dan panel editor menumpuk menjadi satu kolom; judul detail panjang membungkus tanpa membuat overflow. Form editor dan kedua bahasa tetap dapat discroll, sementara kontrol Tiptap dan aksi editor memiliki target minimum 44 px.
- Heading pada setiap halaman publik memiliki satu H1 dan tidak melompati tingkat heading. Skip link menjadi kontrol keyboard pertama, mengarah ke `#main-content`, dan ketika fokus tampil dengan outline 3 px di viewport.
- Alt text cover diperiksa pada halaman daftar dan detail dalam ID/EN. Tes editor memastikan label judul ID/EN terhubung ke input, serta validasi field menampilkan pesan di bawah field dan direferensikan oleh `aria-describedby`.
- Empty state browser dijalankan pada database scratch unik: snapshot profil terbit, nol proyek terbit, dan tidak mengubah `andri_test`. Copy ID/EN tampil, link menuju daftar proyek berfungsi, Contact memiliki target `#contact`, switch bahasa dari About tetap pada About bahasa tujuan, dan tidak ada overflow di ponsel.
- Reorder draft dibaca ulang setelah reload. Tes UI juga menunda Save dan memeriksa error Save, error Terapkan urutan, serta error DELETE sebelum percobaan sukses.

## Isolasi database dan restore

Sebelum suite, tes menyimpan `id`, `sort_order`, dan `published_sort_order` semua row proyek yang sudah ada. Setelah membersihkan ID proyek serta media yang dibuat tes, `finally` mengembalikan kedua kolom untuk seluruh row awal dalam transaksi dan membandingkan snapshot sebelum-sesudah. Assertion pemulihan tersebut lulus pada suite terakhir: **27/27**.

Pemeriksaan restore lokal juga dijalankan ulang dengan database dan upload root scratch. Proyek dan media sintetis tetap tersedia setelah restore dan restart aplikasi; HTML terbit serta byte gambar cocok persis. Credential tidak ditulis ke artefak atau laporan.

## Gate dan pekerjaan tertunda

Motion tetap ditunda sesuai keputusan Wave 8. Saya memakai checklist visual dan aksesibilitas yang relevan dari `design-taste-frontend`; gate skill yang menuntut entrance/motion tidak dijalankan dan tidak diklaim lulus. Deployment, indexing produksi, dan input konten yang masih menunggu Andri juga di luar scope Wave 8.

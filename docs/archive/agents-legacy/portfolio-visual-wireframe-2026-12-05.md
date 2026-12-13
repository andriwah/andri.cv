# Wireframe awal — tampilan portfolio 7 arahan

Status: **sketsa untuk divalidasi Andri**, diperbarui 5 Desember 2026. Ini peta tata letak dan perilaku, belum spesifikasi implementasi atau izin memulai wave. Dua screenshot Andri dipakai sebagai referensi komposisi desktop dan menu tablet/ponsel. SVG lampiran adalah peta Kepulauan Indonesia. Andri telah menetapkan komposisi judul, SVG, dan dua gambar sebagai **section pertama Home**; pada ponsel SVG kecil berada **di atas judul besar**. Tidak ada kode aplikasi yang diubah.

## Legenda

- `[CMS]`: konten/aset dipilih pemilik melalui admin dan baru tampak publik setelah publish.
- `[UI]`: kontrol situs; perilakunya dikelola aplikasi.
- `[REF]`: komposisi terinspirasi screenshot, bukan teks/foto dari contoh.
- Teks `JUDUL BESAR` adalah penanda tempat. Kata `SERVICE` dalam screenshot bukan copy yang ditetapkan untuk portfolio.

## Desktop — halaman Home (tema gelap sebagai contoh)

```text
┌────────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [LOGO TEKS/GAMBAR CMS]            HOME   ABOUT   PROJECT   JURNAL        [☼/☾ UI]   LET'S TALK ↗ │
│  tanpa jabatan di logo                                               mailto: email profil CMS    │
├────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                    │
│  [tidak ada label kota Pekanbaru, Indonesia pada hero]                                              │
│                                                                                                    │
│  ┌─────────────────────────────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │                                                     │  │                                   │  │
│  │  JUDUL BESAR                                        │  │  [🇮🇩 Software Engineer · Indonesia]│  │
│  │                                                     │  │     PETA INDONESIA (SVG)          │  │
│  │  DARI CMS                                           │  │     warna menyesuaikan tema       │  │
│  │  [tipografi display, padat, seperti REF #1]         │  │                                   │  │
│  │                                                     │  └───────────────────────────────────┘  │
│  └─────────────────────────────────────────────────────┘                                         │
│  [kalimat pendukung singkat dari CMS]                                                              │
│                                                                                                    │
├────────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────┐   ┌───────────────────────────────────────────────┐  │
│  │                                        │   │                                               │  │
│  │         GAMBAR EDITORIAL 1             │   │            GAMBAR EDITORIAL 2                 │  │
│  │         upload dari CMS                │   │            upload dari CMS                    │  │
│  │         crop + alt diatur              │   │            crop + alt diatur                  │  │
│  │                                        │   │                                               │  │
│  └────────────────────────────────────────┘   └───────────────────────────────────────────────┘  │
├────────────────────────────────────────────────────────────────────────────────────────────────────┤
│  Selected projects → kartu proyek terbit   |   About teaser   |   Jurnal teaser (jika ada isi)     │
└────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

Judul display dan SVG berada dalam satu baris pada desktop. Dua gambar besar berada tepat di bawahnya, mengikuti ritme referensi pertama. Gambar yang diunggah adalah aset milik pemilik portfolio; screenshot KAJO tidak menjadi konten situs. Header tetap rapi saat bahasa diganti dan panjang judul CMS berubah.

## Tablet/ponsel — header tertutup dan menu terbuka

```text
Ponsel; menu tertutup
┌─────────────────────────────────────┐
│ [LOGO CMS]   [LET'S TALK] [☼/☾] [☰] │
├─────────────────────────────────────┤
│ [🇮🇩 Software Engineer · Indonesia]   │
│ [SVG PETA INDONESIA — KECIL]         │
│ JUDUL BESAR DARI CMS                │
│ [teks pendukung]                     │
├─────────────────────────────────────┤
│ [GAMBAR 1, penuh lebar]              │
│ [GAMBAR 2, penuh lebar]              │
└─────────────────────────────────────┘

Saat burger dibuka — komposisi REF #2
┌─────────────────────────────────────┐
│ [LOGO CMS]   [LET'S TALK] [☼/☾] [×] │
│ ┌─────────────────────────────────┐ │
│ │ HOME                            │ │
│ │ ABOUT                           │ │
│ │ PROJECT                         │ │
│ │ JURNAL                          │ │
│ │─────────────────────────────────│ │
│ │ ID / EN                         │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

Pada tablet panel dapat tampil sebagai kartu lebar seperti referensi; pada ponsel panel memakai lebar yang tersedia. Header tablet dan ponsel sama-sama memakai burger. Di tablet, SVG boleh tetap di sisi judul jika ruang memadai; jika tidak, susun di atas seperti ponsel. Di ponsel, urutan tetap adalah **badge identitas → SVG kecil → judul besar → teks pendukung → gambar 1 → gambar 2**. Badge adalah UI terpisah dari file SVG peta; pada konten Andri berisi bendera Indonesia dan `Software Engineer · Indonesia`. Hapus label kota `Pekanbaru, Indonesia` dari hero tanpa menghapus data lokasi profil. Tombol burger harus menyebut keadaan buka/tutup bagi pembaca layar, dapat dibuka/ditutup dengan keyboard, dan mengembalikan fokus ke tombol ketika ditutup. `LET'S TALK` tetap menuju email, tidak membuka halaman Contact.

## Peta halaman dan konten

| Tujuan nav | Fungsi yang digambarkan                                                                                      | Status pada kode sekarang                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Home       | Section pertama: judul display + SVG + dua gambar CMS; berikutnya pilihan proyek dan pengantar profil/Jurnal | Home ada; komposisi dan dua slot gambar baru                    |
| About      | Profil, pengalaman, pendidikan, stack                                                                        | Halaman ada; tampilan perlu menyesuaikan sistem visual          |
| Project    | Daftar dan detail proyek yang diterbitkan                                                                    | Halaman dan CMS proyek ada                                      |
| Jurnal     | Daftar tulisan dan halaman detail artikel                                                                    | Belum ada; model konten/editor/publikasi perlu brief tersendiri |
| Let's Talk | Membuka aplikasi email melalui `mailto:` memakai email yang dipublikasikan dari CMS                          | Email profil ada; posisi CTA header baru                        |

Logo header punya mode **Teks** (isi teks dari CMS) atau **Gambar** (file upload CMS), dipilih pemilik template. Rekomendasi sementara: jika mode Gambar belum punya aset, tampilkan teks logo dari CMS. Konten yang diterbitkan, termasuk pilihan logo dan dua gambar editorial, perlu dibaca dari data publikasi; draft dan file yang belum dipakai publikasi tetap privat. Bila logo/email belum tersedia, keadaan kosong harus tetap terbaca dan tidak menghasilkan tautan mati.

## Tema terang/gelap

Tema gelap mengambil kontras hitam/hampir putih dari referensi pertama. Tema terang memakai invers yang tenang dari sistem visual yang sama. Tombol tema berada di header desktop dan menu kecil; pilihan pengguna tetap berlaku saat pindah halaman. Gambar tetap gambar yang sama; SVG peta perlu memakai warna yang terbaca di kedua tema. Detail varian logo terang/gelap belum diputuskan.

## Hal yang perlu dipastikan sebelum wave eksekusi

1. Field CMS mana untuk judul display pendek: memakai `headline` yang ada dengan batas tampilan baru, atau membuat field khusus? `headline` saat ini dapat memuat teks panjang; tipografi referensi memerlukan copy ringkas.
2. Apakah dua gambar editorial harus memiliki caption atau tautan ke proyek? Sketsa hanya menampilkan gambar.
3. Jurnal: hanya tulisan personal atau juga catatan teknis? Apakah dikelola dengan draft/preview/publish seperti proyek?
4. Untuk mode Gambar pada dua tema: satu file transparan yang bekerja pada keduanya, atau dua upload terpisah? Tentukan format/ukuran serta fallback bila teks dan gambar sama-sama kosong.
5. Ambang tablet untuk burger akan ditentukan lewat uji layout, bukan angka yang dikunci sebelum slicing. Motion tetap wave terpisah sesuai keputusan Andri.

## Pemeriksaan desain nanti

Tukang perlu memeriksa desktop, tablet, dan ponsel kecil; tema terang/gelap; ID/EN; menu keyboard/fokus; dua gambar dan alt; judul CMS pendek/panjang; logo ada/kosong; email ada/kosong; serta keadaan Jurnal kosong. Ini daftar audit desain untuk wave mendatang, bukan perintah implementasi saat ini.

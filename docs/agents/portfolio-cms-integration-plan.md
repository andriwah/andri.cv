# Rencana integrasi CMS portfolio

Status: **selesai Wave 22–26**, 8 Desember 2026. Baseline akhir `2d67175`; rincian keadaan kode ada di [inventaris project](./project-inventory.md). Rencana ini menghubungkan Home, project, jurnal, dan 404 ke API/CMS dengan fallback. Wave 27 menutup hygiene pre-motion; motion tetap wave terpisah.

## Keputusan produk

- **Default teks kosong:** `Lorem Ipsum` singkat untuk label/judul/logo, dan satu paragraf Lorem untuk deskripsi. Tidak ada teks kosong yang tampil.
- **Default gambar kosong:** wireframe `No image`/`Tanpa gambar`, bukan gambar stok. Peta Indonesia tetap memakai `/indonesia-map.svg` sebagai default.
- **Header/logo dan footer:** logo berasal dari CMS (Teks/Gambar, varian terang/gelap); footer memakai logo yang sama. Fallback teks logo adalah `Lorem Ipsum`.
- **About:** judul tetap `About Me` / `Tentang Saya`; deskripsi memakai field profil yang ada (`contribution`/`intro`), dengan fallback Lorem.
- **Projects:** maksimal 4 kartu di Home mengikuti urutan CMS; semua proyek terbit tetap ada di halaman Projects. Kartu default 4 wireframe. Tombol Website/GitHub hanya tampil jika URL ada dan toggle CMS aktif. Deskripsi section dari CMS.
- **Tech Stack:** empat kategori tetap (Frontend, Backend, Arsitektur & Kualitas, Infra & Tools); label dan daftar item dapat diedit, item dapat ditambah/dihapus/diurutkan. Default empat baris Lorem.
- **Experience:** daftar terurut; setiap entri punya periode, peran, perusahaan, dan deskripsi ID/EN; tambah/hapus/urutkan. Default tiga entri Lorem. Ukuran teks periode dinaikkan sedikit.
- **Contact:** judul besar tetap hardcode; tombol adalah daftar CMS (label ID/EN, jenis/ikon, href, aktif) yang bisa ditambah/diurutkan. Default tiga tombol disabled (Email, GitHub, LinkedIn). Subcopy tetap hardcode dengan varian aman.
- **Project links:** Website dan GitHub disimpan per proyek (draft/publik), dengan toggle tampil masing-masing. Home memakai urutan CMS (`publishedSortOrder`), bukan prioritas featured.
- **Journal:** halaman jurnal belum punya model konten; wave ini hanya menata ulang empty state dan navigasinya. CMS Jurnal adalah proyek terpisah bila dibutuhkan.
- **Education dan field lama:** `education`, `stack`, dan `fullStackSince` dihapus dari schema, admin, tes, dan data JSON. Section pendidikan tidak lagi ada.
- **Dummy images:** `dummy-image-grid-*.webp` dan `home-project-*.webp` dihapus dari runtime/repo setelah tidak dipakai. Enam SVG sumber milik Andri di `public/` tetap untracked dan tidak disentuh. `indonesia-map.svg` dipertahankan.
- **Copy audit:** ide revisi wording hardcode dibuat sebagai dokumen terpisah setelah struktur final, lalu diterapkan setelah disetujui. Tidak dicampur ke migration/schema.

## Urutan wave

| Wave   | Scope                                                                                      | Hasil                                                                                              |
| ------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| **22** | Hero, logo, peta, gambar hero, About, hapus pendidikan/stack/fullStackSince                | Home mengikuti CMS untuk area atas; default Lorem/wireframe/peta; data lama bersih                 |
| **23** | Projects Home: deskripsi CMS, link Website/GitHub + toggle, urutan CMS, 4 kartu, wireframe | Kartu proyek sepenuhnya data-driven; dummy project images hilang                                   |
| **24** | Tech Stack + Experience CMS                                                                | Daftar stack dan pengalaman dapat diedit dari admin; default Lorem; font periode naik              |
| **25** | Contact buttons CMS + footer logo                                                          | Tombol contact dapat diatur/ditambah; default 3 disabled; footer mengikuti logo header             |
| **26** | Projects/Jurnal/404 restyle, copy audit, cleanup, regresi final                            | Halaman non-Home konsisten dengan sistem desain; wording tidak kaku; data/aset tak terpakai hilang |

## Model data

- **Profile `content` JSON** (bertahap): `projectsDescription`, `techStack`, `experience`, `contactButtons`. Field hero/About yang ada dipakai; `education`, `stack`, `fullStackSince` dihapus.
- **Kolom media profile baru:** `home_map_media_id` pada draft dan publication (FK `media_assets`, kind `home_image`).
- **Project baru:** `draftWebsiteUrl`, `publishedWebsiteUrl`, `draftGithubUrl`, `publishedGithubUrl`, `draftShowWebsite`, `publishedShowWebsite`, `draftShowGithub`, `publishedShowGithub`.
- **Media references:** `homeMapMediaId` ditambahkan ke `ProfileMediaReferences`, preview, publikasi, dan cleanup orphan.
- **Migrasi data:** strip `education`, `stack`, `fullStackSince` dari JSON lama; update skema media check jika diperlukan (map memakai `home_image`).

## Batas dan aturan

- Setiap wave mengikuti [standar kode](./coding-standards.md) dan skill [coder/tukang](../../.agents/skills/coder-tukang/SKILL.md); tukang memakai `./scripts/rtk` dan skill yang relevan.
- Tidak ada perubahan konsep visual di luar spesifikasi wave; screenshot bukti wajib.
- Mandor mengaudit per wave dan meng-commit lokal setelah LULUS. Push/deploy menunggu instruksi Andri.
- Copy audit tidak mengubah konten personal tanpa persetujuan; default Lorem tetap sampai konten final diisi.

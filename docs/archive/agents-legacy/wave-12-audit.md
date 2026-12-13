# Audit Wave 12 — final

Tanggal: 5 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline handoff `54f8119`. **Status: LULUS.**

## Spec

| Area            | Hasil audit                                                                                                                                                                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route dan SEO   | `/id/about` dan `/en/about` mengembalikan 404; route, pola URL, dan sitemap lama dibersihkan.                                                                                                                                                             |
| Navigasi        | Home, Project, Jurnal adalah tiga tautan utama pada publik; About tetap sebagai section Home.                                                                                                                                                             |
| About           | Section `#about` mendahului `#work` dengan nomor 01/02; judul besar di kiri, lead dan paragraf di kanan pada desktop, menumpuk pada ponsel. Divider dan tombol `Lihat proyek` yang diminta dihapus. Fallback profil kosong berisi lead dan tiga paragraf. |
| Grid Home       | Slot 4:8 memakai gap 16 px pada desktop/tablet dan 12 px pada ponsel. Tinggi desktop memakai `clamp(14rem,24vw,22rem)`, sekitar 346 px di 1440 px; ponsel memakai rasio 4:3.                                                                              |
| Media           | Saat belum ada publikasi, slot memakai `dummy-image-grid-4.webp` dan `dummy-image-grid-8.webp`. Setelah publish, kedua slot memakai `/api/media/<id>` dengan alt ID/EN. Tes membuktikan perubahan draft belum tampil publik.                              |
| Tema dan visual | Enam screenshot grid pada 1440, 768, dan 390 px dalam terang/gelap telah dibuka. Gambar terbaca, jarak antargambar jelas, crop tidak memotong objek utama, dan tidak ada overflow yang terlihat.                                                          |

## Temuan audit sebelumnya

Seluruh temuan aktif pada putaran sebelumnya **ditutup**:

1. Dummy `No image` diganti fallback WebP dari aset yang diberikan Andri.
2. Tinggi kedua slot diturunkan dan konsisten.
3. `gap-0` diganti gap 16/12 px sesuai breakpoint.
4. Sumber SVG 4,3 MB dan 5,0 MB diturunkan menjadi WebP 51.168 byte dan 54.834 byte untuk pemakaian publik.
5. Tes baru memeriksa sumber fallback, isolasi draft, prioritas media terbit, alt ID/EN, geometri, tema, dan overflow. Screenshot visual baru tersedia di `.tools/state/wave-12/grid-*.png`.

## Standards

Diff Wave 12 mengikuti standar fungsi dan tipe proyek; tidak ada `any` manual baru atau penanganan error yang bermasalah pada area yang diubah. Tes regresi Wave 11 diperbarui agar memeriksa fallback gambar baru. Dokumen pelajaran tukang sesuai temuan nyata. Tidak ada blocker Standards.

## Gate mandor

| Perintah                    | Hasil aktual     |
| --------------------------- | ---------------- |
| `bun run check`             | Lulus, exit 0    |
| `bun run typecheck`         | Lulus, exit 0    |
| `bun run lint`              | Lulus, exit 0    |
| `bun run build`             | Lulus, exit 0    |
| `bun run db:migrate:test`   | Lulus, exit 0    |
| `bun run test:api`          | Lulus, **33/33** |
| `bun run db:verify:restore` | Lulus, exit 0    |
| `git diff --check`          | Lulus, exit 0    |

Log Playwright memuat peringatan hydration atas atribut `bis_*` yang disuntik lingkungan browser; tidak ada tes yang gagal karenanya. Screenshot grid diambil dari fallback sintetis; gambar CMS terbit diverifikasi oleh tes pada kedua bahasa, bukan inspeksi manual terhadap konten pribadi.

## Keputusan commit

Wave 12 **LULUS** dan boleh di-commit lokal. Stage source, tes, turunan WebP, handoff, audit, dan lesson yang relevan saja. `public/dummy-image-grid-4.svg` serta `public/dummy-image-grid-8.svg` adalah sumber asli Andri yang besar dan tidak diperlukan saat runtime; biarkan tidak staged serta tetap utuh di workspace. Tidak ada push atau deployment.

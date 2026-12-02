# Audit Wave 5 — profil dan beranda editorial

Tanggal: 2 Desember 2026. Status akhir: **LULUS setelah revisi; siap commit**. Pembanding: commit Wave 4 `88ec1b2`, [handoff Wave 5](./wave-5-handoff.md), [brief konten](./portfolio-content-brief.md), [brief desain](./portfolio-design-brief.md), dan [standar kode](./coding-standards.md). Mandor tidak mengubah kode aplikasi. Temuan dan prompt di bawah merupakan riwayat audit pertama.

## Audit ulang final

- Jabatan saat ini telah dipisahkan dari periode bekerja di PT JAGA / Assist.id; copy tidak lagi menyiratkan tanggal mulai jabatan yang belum terverifikasi.
- Tautan Contact hanya muncul bila section kontak tersedia. Periode pendidikan disimpan dan ditampilkan menurut bahasa; migrasi `0008` menangani snapshot profil lama. Periode lama di luar pola yang dikenal tetap perlu pemeriksaan editorial saat ada datanya.
- Label UI baru memakai Paraglide. Tes profil menggunakan data sintetis dan mengembalikan draft serta publikasi ke keadaan awal, termasuk pada kegagalan tes.
- Pesan validasi kini diambil secara bertipe dan ditampilkan di dekat field terkait. Editor dipisahkan menjadi controller, form, dan kelompok field. Tidak ditemukan `any` manual.
- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, dan `git diff --check` lulus. Verifikasi migrasi pada database scratch kosong serta pengulangan lulus. `bun run test:api` lulus 15/15.

Keputusan: **Wave 5 lulus**. Tidak ada temuan yang menghalangi commit. Catatan perbaikan kecil yang dapat ditangani pada pekerjaan berikutnya: validasi periode pendidikan untuk entri parsial dan pemeriksaan terjemahan periode lama yang tidak dikenal migrasi.

## Spec

1. **P1 — masa kerja perusahaan melekat pada jabatan saat ini.** `src/modules/profile/components/public-profile.tsx` menampilkan jabatan `Officer Software Engineer — Enterprise` langsung disusul `PT JAGA / Assist.id · sejak Mei 2023–sekarang`. Ini dapat dibaca sebagai jabatan tersebut dimulai Mei 2023, padahal tanggal mulai jabatan belum dikonfirmasi. Pisahkan label `Jabatan saat ini` dari `Bekerja di PT JAGA / Assist.id sejak Mei 2023`; jangan memakai `sejak` di depan rentang yang sudah berakhir `–sekarang`.
2. **P2 — tautan Contact dapat buntu.** Header selalu merender `href="#contact"`, sedangkan section kontak tidak ada bila profil belum terbit atau semua kontak kosong. Sembunyikan aksi tersebut atau sediakan tujuan yang benar-benar selalu ada. Uji dua kondisi itu.
3. **P2 — periode pendidikan tidak terlokalisasi.** `education[].period` hanya satu string; halaman Inggris menampilkan `Agustus 2022–Februari 2023` dari fixture Indonesia. Simpan ID/EN atau tanggal terstruktur yang diformat per locale. Uji kedua bahasa.
4. **P2 — tes tidak memakai data sintetis dan meninggalkan state.** `tests/api/profile.spec.ts` memakai nama/kontak asli Andri sebagai fixture dan berakhir dengan profil terbit di `andri_test`. Handoff meminta data sintetis serta isolasi/cleanup. Pulihkan keadaan draft dan publikasi awal setelah tes, termasuk saat assertion gagal, tanpa menyentuh `andri_dev`; screenshot visual dapat memakai fixture uji yang jelas sintetis.
5. **P3 — teks UI baru menghindari Paraglide.** `public-profile.tsx` menambah kamus ID/EN lokal. Keputusan stack menempatkan teks UI di Paraglide. Pindahkan label/empty state baru ke `messages/id.json` dan `messages/en.json`; konten profil tetap dari database.

## Standards

1. **P2 — pesan validasi dapat menjadi `[object Object]`.** `FieldErrors` di `src/modules/profile/components/profile-admin-editor.tsx` memakai `String(error)` untuk error non-string. TanStack Form/Zod dapat mengirim objek issue. Ambil pesan dari bentuk yang tervalidasi dan tampilkan error yang dapat dipahami.
2. **P2 — form belum menunjukkan semua error pada field terkait.** Hanya `name` dan `location` memiliki `FieldErrors` langsung; field headline, intro, role, pendidikan, dan kontak tidak. Error publish dikumpulkan di akhir form. Hubungkan error client/server ke field serta bahasa terkait dengan `aria-invalid`/`aria-describedby` bila perlu.
3. **P2 — komponen editor memikul banyak tugas.** `profile-admin-editor.tsx` sekitar 600 baris memadukan pemuatan, parsing, save/publish, wrapper field, dan seluruh form. Pisahkan menurut tanggung jawab nyata tanpa membuat abstraksi generik atau memecah tiap input secara spekulatif. Tidak ditemukan `any` manual.

## Bukti yang lulus dan review visual

- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`: lulus.
- Migrasi pada database scratch kosong dan pengulangan: lulus.
- `bun run test:api`: 15/15 lulus, termasuk auth, project, dan profile. Temuan di atas belum tercakup assertion yang memadai.
- Screenshot Playwright 1440 dan 390 piksel telah diperiksa mandor. Komposisi terang, tipografi besar, garis pemisah, dan susunan mobile sejalan dengan arah editorial; tidak tampak overflow besar pada dua gambar. Screenshot belum membuktikan kualitas isi atau kondisi tanpa kontak.

## Prompt revisi siap kirim untuk tukang

```text
Revisi Wave 5 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/wave-5-handoff.md, docs/agents/wave-5-audit.md, docs/agents/portfolio-content-brief.md, dan docs/agents/coding-standards.md. Jangan commit atau push; mandor akan audit ulang.

Perbaiki temuan audit:
1. Pada halaman About/beranda, pisahkan jabatan saat ini dari masa kerja di PT JAGA / Assist.id. Jangan menyiratkan jabatan Officer sudah dimulai Mei 2023. Perbaiki juga frasa janggal `sejak Mei 2023–sekarang` pada ID/EN dan tambahkan assertion copy.
2. Jangan render link Contact `#contact` bila section kontak tidak ada. Uji keadaan profil belum terbit dan kontak kosong.
3. Lokalisasi periode pendidikan (ID/EN atau tanggal terstruktur) dan uji bahwa teks bulan Indonesia tidak muncul di halaman EN. Buat migrasi bila schema berubah; jangan merusak snapshot yang sudah ada.
4. Ganti fixture profil dengan data sintetis dan buat cleanup/restore state profil draft/terbit di `andri_test`, termasuk bila tes gagal. Jangan menyentuh development DB. Pastikan tes dapat dijalankan berulang tanpa mengubah konten awal.
5. Pindahkan label UI baru dari kamus lokal ke Paraglide. Konten profil tetap dibaca dari snapshot DB.
6. Tangani error Zod/TanStack Form secara bertipe, tampilkan error dekat field dan bahasa yang terkait, bukan `[object Object]` atau hanya daftar di akhir form. Pecah editor profil berdasarkan tanggung jawab nyata sambil menjaga perilaku save/preview/publish dan akses owner.

Jalankan check, typecheck, lint, build, migrasi scratch kosong/ulang, tes Playwright API/E2E, serta git diff --check. Serahkan diff/status, hasil tes, dan screenshot baru desktop/mobile. Jangan mulai media upload, SEO lengkap, atau motion. Mandor akan audit dan commit hanya jika lulus.
```

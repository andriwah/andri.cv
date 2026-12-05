# Wave 10 — identitas CMS dan beranda editorial

Status: handoff mandor untuk coder/tukang, 5 Desember 2026. Branch kerja `codex/portfolio-rewrite`; baseline `5faf05c` (dokumen keputusan visual terakhir). Wave 9 sudah lulus. Handoff ini mengunci keputusan implementasi untuk tujuh arahan visual Andri pada [brief desain](./portfolio-design-brief.md) dan [wireframe](./portfolio-visual-wireframe-2026-12-05.md). Screenshot KAJO adalah referensi komposisi, bukan aset atau copy situs.

## Tujuan dan hasil yang terlihat

Pengunjung melihat header berlogo milik pemilik situs, navigasi Home/About/Project/Jurnal, CTA Let's Talk yang membuka email, pilihan tema terang/gelap, dan section pertama Home dengan judul display, SVG peta Indonesia, serta dua gambar editorial dari CMS. Di tablet dan ponsel, navigasi menjadi menu burger seperti referensi. Pemilik dapat mengubah konten visual melalui admin privat dan menerbitkannya melalui alur draft/preview/publish yang sudah ada.

## Keadaan awal yang diverifikasi

- Home, About, daftar/detail Project, profil CMS, upload sampul proyek/CV, dan draft/preview/publish sudah ada. Header sekarang memuat nama serta jabatan hardcoded; nav belum sesuai brief.
- Belum ada halaman, model, editor, atau publikasi Jurnal. Media kind saat ini hanya `project_image` dan `cv_pdf`.
- Token tema `.dark` tersedia dalam CSS, tetapi kontrol, persistensi, dan pemeriksaan tema menyeluruh belum ada.
- `profile.headline` adalah teks terjemahan panjang (batas 1200), sehingga tidak cocok langsung menjadi judul display singkat.

## Keputusan mandor untuk wave ini

1. **Judul display:** tambah field opsional `homeDisplayTitle` per bahasa, maksimal 64 karakter. Jika kosong, gunakan nama profil terbit sebagai fallback. Teks pendukung memakai konten profil terbit yang relevan; jangan membuat klaim personal baru. Judul tetap aman saat teks panjang atau belum terisi. Kata `SERVICE` dari screenshot bukan nilai bawaan.
2. **Logo:** admin memilih mode `text` atau `image`. `logoText` dapat diisi pemilik; fallback ke nama profil terbit. Mode gambar memiliki upload utama untuk tema terang dan upload opsional untuk tema gelap. Jika varian gelap kosong, tampilkan teks logo saat tema gelap, agar kontras terjaga. Jika gambar utama belum siap/terbit, tampilkan teks. Nama Andri dan jabatan tidak ditanam sebagai fallback permanen pada komponen header. Gambar logo memiliki alt dari teks logo/nama profil.
3. **Gambar editorial:** dua slot berurutan pada profil Home, masing-masing mereferensikan media upload dan memiliki alt ID/EN yang wajib saat slot diterbitkan. Slot tanpa media tidak menghasilkan gambar rusak atau ruang kosong yang menipu. Desktop menampilkan dua gambar berdampingan; ponsel menumpuk sesuai urutan. Validasi tipe/ukuran file mengikuti disiplin upload yang ada; terima PNG, JPEG, atau WebP, bukan SVG upload bebas.
4. **SVG peta:** gunakan SVG yang diberikan Andri di lampiran lokal `/home/andriwah/.codex/attachments/f4fe361d-0b63-47f5-8595-b9563b1ab92b/Pasted text.txt` sebagai sumber aset statis repo. Periksa dan rapikan atribut warna agar mengikuti tema; jangan injeksikan SVG mentah dari CMS. Desktop: di sisi judul. Ponsel: kecil di atas judul. SVG bersifat dekoratif, tanpa informasi yang hilang bila disembunyikan dari pembaca layar.
5. **Jurnal pada wave ini:** buat route indeks Jurnal ID/EN dengan empty state yang jelas dan tautan kembali ke Home/Project. Ini membuat nav berfungsi. Halaman kosong diberi `noindex` dan tidak masuk sitemap. Model artikel, editor, detail, dan publikasi Jurnal memerlukan brief dan wave tersendiri; jangan mengarang artikel.
6. **Tema:** pilihan awal mengikuti preferensi sistem; pilihan eksplisit pengguna tersimpan dan konsisten saat navigasi/reload. Terapkan pada seluruh halaman publik dan admin, termasuk header, menu, dialog/form, fokus, dan SVG. Hindari flash tema yang mengganggu saat SSR/hydration. Pastikan kedua logo dapat dibaca sesuai aturan fallback di atas.
7. **Navigasi:** label ID/EN sesuai lokalisasi yang ada. CTA Let's Talk memakai email profil **terbit** melalui `mailto:`; bila email terbit kosong, CTA tidak menjadi tautan mati. Bahasa yang dipilih tetap terjaga saat navigasi. Menu burger aktif pada lebar tablet/ponsel berdasarkan hasil uji layout, tidak berdasarkan breakpoint yang dipilih tanpa melihat hasil.

Keputusan 1–7 adalah rekomendasi implementasi mandor untuk memenuhi brief Andri, bukan klaim bahwa Andri telah menyetujui detail field/format secara terpisah. Bila ada batas arsitektur yang membuat kontrak ini berisiko, tukang mencatat alternatif dan bukti sebelum mengganti perilaku.

## Urutan kerja

1. Periksa model profil, skema Zod, tabel draft/publikasi, alur publish/preview, media access, SSR, i18n, dan komponen header. Tetapkan migrasi yang mempertahankan data lama; field baru opsional dan profil terbit lama tetap dapat dirender.
2. Implementasikan kontrak data dan upload logo/gambar editorial. Simpan referensi media pada draft serta snapshot publikasi sesuai pola yang ada. Lindungi upload/preview/admin dengan owner auth. Media draft tidak dapat diakses anonim; media yang diterbitkan dapat diakses publik hanya jika masih dirujuk oleh publikasi yang sah. Update pencegahan delete media yang masih dipakai draft/publikasi.
3. Tambahkan field dan pratinjau admin yang jelas: pilihan mode logo, teks, upload utama/gelap, judul ID/EN, dua gambar dan alt ID/EN; tampilkan validasi dan keadaan upload/gagal. Publish harus atomik dengan data terkait; draft yang belum terbit tidak membocor ke publik, termasuk metadata SEO.
4. Bangun header responsif, theme switch, section pertama Home, dan route Jurnal kosong. Gunakan Tailwind/shadcn sesuai pemakaian proyek; CSS khusus hanya untuk kebutuhan tipografi/komposisi yang jelas. Konten profil yang sudah ada tetap dapat ditemukan; urutan heading semantik dipertahankan.
5. Verifikasi integrasi, aksesibilitas, visual, dan regresi. Pakai fixture sintetis dan database/upload test atau scratch untuk alur yang memutasi data. Bersihkan fixture buatan tes; jangan memakai data development atau aset pribadi sebagai fixture.

## Kriteria audit yang harus terbukti

- **CMS/publikasi:** perubahan logo, judul, dan kedua gambar terlihat di preview privat tetapi tidak di publik sebelum publish; setelah publish terlihat di kedua bahasa; unpublish/pergantian/hapus media tidak membocorkan draft atau merusak halaman. Migrasi tidak menghapus profil lama. Semua endpoint baru owner-only bila menyentuh draft/upload.
- **Identitas:** mode teks dan mode gambar berfungsi; fallback ketika aset utama/gelap atau teks belum lengkap terbaca di kedua tema. Tidak ada jabatan di logo. Penggantian nama/logo CMS mengubah header tanpa edit source. Alt gambar logo masuk akal.
- **Home:** judul dari CMS, SVG di sisi judul desktop dan kecil di atas judul ponsel; dua gambar CMS berdampingan desktop, menumpuk ponsel; alt ID/EN benar. Data kosong dan judul panjang tidak menghasilkan gambar rusak, horizontal scroll, atau layout pecah.
- **Nav/tema:** Home/About/Project/Jurnal menuju route valid; Let's Talk menuju email terbit. Tablet/ponsel menampilkan burger, menu buka/tutup dengan klik, keyboard, Escape, dan setelah navigasi; `aria-expanded`, fokus, dan focus return benar. Theme switch bisa dioperasikan keyboard, mengikuti sistem sebelum pilihan eksplisit, lalu persisten. ID/EN dan seluruh halaman publik/admin terbaca di terang/gelap.
- **Jurnal:** empty state ID/EN bermakna, `noindex`, tidak ada tautan detail atau artikel palsu.
- **Regresi:** proyek, profil, admin, media/CV, SEO, dan autentikasi yang ada tetap berfungsi. Tidak ada klaim profesional atau konten proyek baru yang belum diverifikasi.

## Pemeriksaan dan bukti serah terima

Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test:api`, dan `git diff --check`. Jalankan verifikasi migrasi/restore yang relevan bila skema berubah. Tambah tes Playwright yang menguji invariant draft/publish/media, fallback logo dan tema, nav/menu keyboard, Jurnal kosong serta SEO. Inspeksi browser nyata melalui Playwright MCP bila tersedia: desktop, tablet, ponsel kecil; terang/gelap; ID/EN; menu tertutup/terbuka; mode logo teks/gambar; gambar ada/kosong. Catat ukuran viewport, hasil, dan lokasi screenshot lokal yang tidak masuk Git. Tulis `docs/agents/wave-10-tukang-handoff.md` dengan baseline, daftar perubahan, migrasi, matriks bukti, hasil perintah aktual, risiko tersisa, dan status Git. Berhenti untuk audit mandor tanpa commit, push, atau deploy.

Standar kode: [coding-standards.md](./coding-standards.md) — functional programming, named arrow function `const hitung = () => {}`, tipe konkret tanpa `any` manual, `try/catch` pada batas operasi yang bisa gagal, modul sesuai tanggung jawab, dan optimasi berdasarkan bukti. Gunakan skill coder/tukang serta skill desain proyek; keputusan eksplisit Andri mengungguli default skill. Motion/animasi tetap menunggu brief terpisah.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 10 pada branch codex/portfolio-rewrite, baseline 5faf05c. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/mandor-workflow.md, docs/agents/portfolio-master-plan.md, docs/agents/coding-standards.md, docs/agents/portfolio-design-brief.md, docs/agents/portfolio-visual-wireframe-2026-12-05.md, dan docs/agents/wave-10-handoff.md. Cek git status/diff sebelum mengubah file; pertahankan perubahan lain bila ada.

Implementasikan identitas CMS dan beranda editorial persis sesuai kontrak Wave 10: logo header mode Teks/Gambar dengan upload utama dan varian gelap opsional serta fallback teks; tanpa jabatan hardcoded; judul display Home ID/EN pendek dari CMS; SVG peta lampiran di sisi judul desktop dan kecil di atas judul ponsel; dua gambar editorial CMS dengan alt ID/EN; nav Home/About/Project/Jurnal; Let's Talk mailto email profil terbit; burger tablet/ponsel yang aksesibel; dark mode system default dengan pilihan tersimpan pada publik dan admin. Untuk Jurnal di wave ini, buat indeks empty state ID/EN yang valid dan noindex; model/editor/detail artikel menunggu wave berikutnya. Jangan menyalin aset/copy KAJO atau mengarang konten personal. Jangan menambahkan motion.

Jaga draft/preview/publish, owner-only admin/upload, isolasi media draft dan media terbit, migrasi aman untuk data lama, dan SEO. Ikuti functional programming, named arrow function, tipe konkret tanpa any manual, try/catch di boundary, pemisahan modul sesuai tanggung jawab, Tailwind/shadcn sesuai proyek. Tambah tes Playwright yang membuktikan acceptance criteria pada handoff, bukan hanya render. Jalankan check, typecheck, lint, build, test:api, git diff --check, dan verifikasi migrasi/restore yang relevan. Periksa visual nyata desktop/tablet/ponsel, ID/EN, terang/gelap melalui Playwright MCP bila tersedia; dokumentasikan screenshot dan keterbatasan aktual.

Tulis docs/agents/wave-10-tukang-handoff.md berisi baseline, file/perubahan, skema/migrasi, bukti per kriteria, hasil gate, screenshot, risiko tersisa, serta status Git. Jangan commit, push, atau deploy. Serahkan diff dan berhenti untuk audit mandor.
```

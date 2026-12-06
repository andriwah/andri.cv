# Wave 14 — section Projects pada Home

Status: handoff mandor untuk coder/tukang, 6 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline: Wave 13 lulus pada `b90cead`; periksa HEAD/status aktual sebelum mulai. Referensi visual: screenshot Andri 6 Desember 2026 pukul 16.59. Screenshot adalah acuan komposisi, bukan sumber logo, foto, nama proyek, atau copy.

## Keputusan produk dan desain

Ganti **section Home `#work` berbentuk daftar “Selected work/Karya terpilih”** dengan section editorial **“PROJECTS” / “PROYEK”**. Susunan dari atas: label kecil dan penomoran 02, judul display sangat besar, satu deskripsi ringkas, grid kartu dua kolom × dua baris, lalu tombol `Lihat semua proyek / View all projects` menuju halaman daftar proyek lokal. Jangan memakai tagline, nama Acme/Kanba/Utosia/Goldline, logo, atau foto dari screenshot.

Untuk tahap slicing ini, deskripsi section memakai **Lorem ipsum** sebagai dummy yang jelas sementara. Ketika belum ada proyek terbit, tampilkan tepat empat kartu wireframe: bidang gambar berlabel `No image`, judul netral `Project 01–04` / `Proyek 01–04`, dan ringkasan Lorem ipsum pendek. Kartu dummy **tidak dapat diklik** dan tidak menyamar sebagai karya Andri. Bila proyek terbit tersedia, tampilkan data CMS asli hingga maksimal empat kartu; gambar kartu tetap menggunakan wireframe `No image` pada tahap slicing ini sesuai permintaan Andri, sedangkan judul/ringkasan berasal dari publikasi. Kartu CMS dapat menuju detail proyek yang benar. Jangan mencampur draft atau mengarang tahun proyek.

Tombol bawah selalu menuju route daftar proyek ID/EN yang benar; di halaman daftar semua proyek terbit tetap terlihat. Jika jumlah proyek terbit kurang dari empat, isi slot tersisa dengan kartu dummy non-interaktif agar slicing 2×2 tetap dapat dilihat. Bila API proyek gagal, tampilkan pesan unavailable yang sudah ada dan jangan menyajikan dummy sebagai seolah data terbit.

## Kontrak layout

- Desktop/laptop: heading dan deskripsi seperti referensi, lalu grid dua kolom dengan empat kartu maksimal. Visual kartu dominan; di bawahnya strip teks judul dan ringkasan singkat yang nyaman dibaca. Samakan rasio visual, tepi luar, dan tinggi dua kartu dalam satu baris. Beri jarak antarkartu yang konsisten dengan grid Home; tidak ada gambar rusak.
- Tablet: tetap dua kolom bila kartu dan teks masih layak dibaca; berubah satu kolom pada lebar yang tidak cukup. Ponsel: satu kolom, urutan 01–04; tidak ada horizontal scroll.
- `No image` adalah placeholder wireframe dengan kontras cukup di tema terang/gelap. Bukan ikon broken image atau gambar referensi. Gunakan heading semantik `h2`, tautan/CTA dengan fokus keyboard jelas, dan lokalisasi ID/EN.
- Kartu dummy dan deskripsi Lorem ipsum adalah **konten sementara**, bukan konten SEO proyek. Jangan memasukkan nama proyek dummy ke sitemap, detail route, metadata, atau API.

## Scope teknis dan audit

Perbarui `ProjectSection` pada `src/modules/profile/components/public-profile.tsx`, pemilih Home pada `src/modules/projects/home-projects.ts` dari batas 3 menjadi 4 sambil mempertahankan prioritas featured, pesan i18n, dan style yang relevan. Pertahankan CMS/proyek detail, draft/publish, dan halaman daftar proyek. Pisahkan presentasi kartu dummy dari kartu CMS dengan tipe/data yang jelas; hindari duplikasi markup besar.

Kriteria penerimaan: screenshot 1440, 768, 390, dan 320 px dalam ID/EN serta terang/gelap; empat kartu dummy saat nol proyek; 1–3 proyek terbit ditambah slot dummy; empat dari lima proyek terbit dan CTA menuju daftar lengkap; link dummy tidak ada, link proyek terbit valid; error API tidak disamarkan; tidak ada overflow. Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, Playwright relevan untuk Home/proyek/SEO, dan `git diff --check`. Tes tambahan hanya untuk perilaku data dan link yang belum terbukti; bukti visual memakai browser nyata. Handoff tukang wajib berisi screenshot, gate aktual, risiko, dan status Git. Mandor akan audit lalu commit jika lulus.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 14 pada branch codex/portfolio-rewrite. Baca AGENTS.md, skill coder-tukang dan design-taste-frontend, docs/agents/coding-standards.md, docs/agents/wave-14-handoff.md, serta keputusan terbaru Andri. Cek HEAD/status/diff dan jangan sentuh dua SVG dummy besar yang masih untracked.

Ganti section daftar Selected work di Home dengan section PROJECTS/PROYEK sesuai screenshot: label kecil/nomor 02, judul display besar, deskripsi Lorem ipsum sementara, grid maksimum empat kartu (dua kolom desktop, satu kolom ponsel), dan tombol bawah menuju halaman daftar proyek. Saat nol proyek terbit, tampilkan empat kartu wireframe No image + judul Project/Proyek 01–04 + ringkasan Lorem ipsum; dummy tidak punya link detail. Saat ada proyek terbit, tampilkan data CMS terbit hingga empat, isi sisa slot dengan dummy, dan gunakan visual No image pada seluruh kartu untuk tahap slicing ini. Kartu CMS menaut ke detail yang valid. Jika proyek >4, selebihnya terlihat di halaman daftar melalui CTA. Jangan menyalin foto/logo/nama proyek/copy screenshot atau membocorkan draft.

Pertahankan prioritas featured saat mengubah batas pemilih Home dari 3 ke 4. Jaga ID/EN, tema terang/gelap, aksesibilitas, SEO, error API, dan layout tanpa overflow. Ikuti functional programming, named arrow function, tipe konkret tanpa any manual, try/catch pada boundary. Verifikasi browser 1440/768/390/320 px; tes perilaku data/link dan jalankan check, typecheck, lint, build, Playwright relevan, git diff --check. Tulis docs/agents/wave-14-tukang-handoff.md dengan bukti screenshot, hasil gate, dan status Git. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

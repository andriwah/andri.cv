# Wave 11 — fallback visual editorial, tata letak header Gambar 1–3, dan menu layar kecil

Status: handoff mandor untuk coder/tukang, 5 Desember 2026. Branch kerja `codex/portfolio-rewrite`; baseline `411d039` (Wave 10 lulus audit). Dokumen ini menerjemahkan umpan balik visual langsung Andri terhadap [Gambar 1], [Gambar 2], dan [Gambar 3] setelah memeriksa `http://127.0.0.1:3000`.

## Konteks mengapa elemen belum tampak pada `127.0.0.1:3000`

Database development lokal (`andri_dev`) saat ini belum memiliki baris publikasi profil (`profile_publications` kosong, sehingga `profile === null`). Pada Wave 10, ketiadaan profil terbit membuat logo, tombol `Let’s Talk`, deskripsi hero, dua gambar editorial, dan badge di atas peta disembunyikan. Wave 11 menambahkan fallback visual yang aman (tanpa mengarang fakta personal atau membocorkan draft privat) serta merapikan tata letak header desktop dan layar kecil sesuai referensi Gambar 1–3.

## Keputusan dan kontrak Wave 11

### 1. Header desktop dan fallback identitas (Gambar 1)

- **Tata letak desktop (`> 900px`):** tiga zona sebaris seperti referensi Gambar 1 — **kiri**: Logo; **tengah**: navigasi utama (`Beranda/Home`, `Proyek/Projects`, `Tentang/About`, `Jurnal/Journal`); **kanan**: grup aksi rapi berisi pemilih bahasa `ID / EN`, `ThemeToggle`, dan CTA `Let’s Talk`.
- **Fallback logo `ANDRI`:** pada mode teks atau ketika aset gambar utama belum tersedia/terbit (`profile === null` atau `logoText` & `name` kosong), `PublicLogo` menampilkan **`ANDRI`** sebagai fallback teks wordmark tanpa jabatan. Ketika pemilik mengisi `logoText`, `name`, atau mengunggah gambar logo dan menerbitkannya lewat CMS, data terbit tetap menjadi prioritas utama.
- **Fitur `Let’s Talk`:** CTA `Let’s Talk` selalu tampil di kanan header (desktop maupun layar kecil). Bila email profil terbit tersedia, tautan memakai `mailto:<email>`. Bila profil belum terbit atau email terbit kosong, tampilkan pill `Let’s Talk` dalam keadaan non-tautan / non-aktif (`aria-disabled="true"` atau `<button type="button" disabled>` dengan keterangan jelas bahwa email belum diterbitkan), **bukan** `href="mailto:"` atau `href="#contact"` mati.

### 2. Hero desktop, deskripsi fallback, dan 2 slot gambar `No image` (Gambar 1 & Gambar 3)

- **Judul display hero:** bila `homeDisplayTitle` dan `name` terbit belum ada (`profile === null`), tampilkan judul display fallback **`ANDRI`** (bukan kalimat panjang `"Profil lengkap belum diterbitkan."` di `<h1>` hero, agar komposisi hero tetap ringkas). Pesan belum diterbitkan boleh tetap muncul di bagian bawah (About/Projects).
- **Deskripsi di bawah judul hero:** bila `headline` dan `intro` profil terbit belum ada, tampilkan placeholder Lorem Ipsum di bawah judul hero (`Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`). Begitu profil terbit memiliki `headline`/`intro`, konten CMS menggantikannya sepenuhnya.
- **2 slot gambar di bawah hero:** section `.editorial-home-images` selalu tampil sebagai grid 2 kolom di desktop dan menumpuk 1 kolom di ponsel. Untuk masing-masing slot (slot 1 dan slot 2):
  - Bila media ID terbit tersedia dan berhasil dimuat: tampilkan `<img>` dengan `alt` terbit.
  - Bila media ID belum ada (atau gambar gagal dimuat): tampilkan kotak placeholder berborder (`aspect-[4/3]`, border `border-editorial-rule`, background halus sesuai tema terang/gelap) dengan label **`No image`** di tengahnya — tanpa ikon rusak (`<img>` broken) dan tanpa membocorkan aset draft.
- **Peta Indonesia & badge identitas (Gambar 3):**
  - `PublicIdentityBadge` selalu tampil di atas `/indonesia-map.svg` dalam gaya pill raised (`rounded-full`, border tipis, background `bg-editorial-paper-raised`, teks kontras di mode terang dan gelap, bayangan halus).
  - Bila profil terbit tersedia, baca `countryFlagCode`, `publicIdentity[locale]`, dan `publicCountry[locale]` dari publikasi. Bila `profile === null` (belum ada publikasi), tampilkan **dummy badge**: `🇮🇩 Software Engineer · Indonesia`.
  - Di desktop (`> 900px`), blok badge + peta tampil di kolom kanan hero sejajar judul besar.

### 3. Header dan menu pada layar kecil `<= 900px` (Gambar 2)

- **Susunan header layar kecil (`<= 900px`):** tiga zona dalam bar header sesuai sketsa Gambar 2:
  1. **Sudut kiri:** Logo (`ANDRI` atau logo CMS, ukuran ringkas agar muat di ponsel).
  2. **Tengah:** **Gambar 3 mini (badge + peta Indonesia)** yang ukurannya menyesuaikan tinggi dan lebar header secara proporsional; pada layar sangat sempit (mis. `320px`–`420px`) jaga agar tidak menimbulkan horizontal overflow (`scrollWidth <= clientWidth`) — misalnya badge berukuran compact dan peta diskalakan rapi di bawahnya/sejajar dalam slot tengah header. Saat header layar kecil menampilkan Gambar 3, sembunyikan blok duplikat peta + badge di hero Home pada viewport `<= 900px` agar tidak tampil dua kali (atau pastikan hanya satu yang aktif per ukuran layar).
  3. **Sudut kanan:** tombol CTA **`Let’s Talk`** (pill gelap berkontras tinggi dengan indikator titik, mengikuti tema) dan tombol menu **`Menu` / `Close`** (pill terang berborder dengan ikon tiga titik vertikal / burger atau ikon close, target sentuh minimal `44×44 px`).
- **Panel menu terbuka (Gambar 2):**
  - Saat tombol menu dibuka pada `<= 900px`, tampilkan kartu dropdown mengambang berlatar raised (`bg-editorial-paper-raised`, sudut membulat `rounded-2xl`, border tipis, bayangan lembut) yang tetap terbaca di mode terang dan gelap.
  - Daftar tautan vertikal di dalam kartu memakai tipografi display proyek yang sudah ada: `HOME`, `PROJECTS`, `ABOUT`, `JOURNAL` (mengikuti lokalisasi atau label proyek yang ada; penanda titik aktif pada halaman saat ini sesuai referensi Gambar 2).
  - Sertakan pemilih bahasa (`ID` / `EN`) dan `ThemeToggle` pada baris utilitas di bagian bawah kartu menu layar kecil (dipisahkan garis tipis di bawah daftar tautan utama, target sentuh minimal `44×44 px`), sehingga header bar utama tetap bersih 3 zona seperti Gambar 2 tanpa sesak atau horizontal overflow.
  - Pertahankan aksesibilitas penuh: `aria-controls`, `aria-expanded`, fokus pindah ke tautan pertama saat terbuka, `Escape` menutup dan mengembalikan fokus ke tombol menu, serta menutup saat tautan diklik.

## Catatan dependensi/kompatibilitas tes yang perlu diselaraskan

1. Karena `Let’s Talk` berpindah ke zona kanan header (di luar `<nav className="public-navigation-menu">` pada desktop dan sebagai tombol kanan pada layar kecil), perbarui selector yang sebelumnya mencari `Let’s Talk` di dalam `.public-navigation-menu` (termasuk [tests/api/project-order-delete.spec.ts](../../tests/api/project-order-delete.spec.ts) dan [tests/api/wave-10.spec.ts](../../tests/api/wave-10.spec.ts)) menjadi mencari di dalam `.editorial-header` / `<header>`.
2. Pada [tests/api/profile.spec.ts](../../tests/api/profile.spec.ts), tes saat `profile` belum terbit memeriksa bahwa `href="#contact"` dan `id="contact"` tidak muncul. Karena `Let’s Talk` saat email kosong memakai state non-tautan (`aria-disabled="true"` / `<button disabled>`), kontrak privasi ini tetap aman.
3. Pada [tests/api/wave-10.spec.ts](../../tests/api/wave-10.spec.ts), perbarui ekspektasi posisi peta/badge pada 390 px / 320 px (kini berada di tengah `.editorial-header` di atas hero, bukan di dalam `.editorial-hero`), serta tambahkan pengujian eksplisit untuk kondisi `profile === null` (logo dummy `ANDRI`, deskripsi `Lorem ipsum`, 2 kotak `No image`, badge dummy `Software Engineer · Indonesia`, dan pill `Let’s Talk` non-mati).
4. **Klarifikasi opsional untuk Andri (bukan blocker memulai Wave 11):** pada Gambar 2 label menu memakai bahasa Inggris (`HOME`, `ABOUT US`, `PROJECTS`, `CONTACT`). Dalam implementasi bilingual kita, menu mengikuti route proyek yang sudah ada (`Beranda/Home`, `Proyek/Projects`, `Tentang/About`, `Jurnal/Journal`) sementara CTA `Let’s Talk` tetap di kanan header.

## Pemeriksaan dan bukti serah terima

Jalankan seluruh gate: `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api` (suite penuh), `bun run db:verify:restore`, dan `git diff --check`. Periksa secara visual melalui Playwright screenshot (atau Playwright MCP jika tersedia) pada **1440×1000**, **768×1024**, **390×844**, dan **320×844**, kondisi **profil terbit** dan **profil kosong (fallback dummy)**, mode **terang/gelap**, serta **menu layar kecil tertutup & terbuka**. Simpan screenshot di `.tools/state/wave-11/` (diabaikan Git) dan tulis `docs/agents/wave-11-tukang-handoff.md`. Jangan commit, push, atau deploy; berhenti untuk audit mandor.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 11 pada branch codex/portfolio-rewrite, baseline 411d039. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/mandor-workflow.md, docs/agents/coding-standards.md, docs/agents/portfolio-design-brief.md, dan docs/agents/wave-11-handoff.md.

Implementasikan perubahan UI & fallback visual persis sesuai kontrak Wave 11:
1. [Header desktop > 900px] Susun 3 zona: logo di kiri, menu nav (Home/Projects/About/Journal) di tengah, serta grup aksi rapi di kanan (switch bahasa ID/EN, `ThemeToggle`, dan CTA `Let’s Talk`). Jika logo/nama terbit belum tersedia, tampilkan dummy teks wordmark `ANDRI` (tanpa jabatan). Jika email profil terbit tersedia, `Let’s Talk` memakai `mailto:`; jika profil belum terbit atau email kosong, tetap tampilkan pill `Let’s Talk` dalam kondisi non-link/non-aktif (`aria-disabled="true"` / button disabled) tanpa `href="#contact"` atau `mailto:` kosong.
2. [Hero & fallback saat profil/media belum tersedia] Jika `homeDisplayTitle` dan `name` terbit belum ada, tampilkan `ANDRI` di `#home-title`; jika `headline` & `intro` belum ada, tampilkan deskripsi placeholder `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`; pada `.editorial-home-images`, selalu render 2 slot (2 kolom desktop, 1 kolom ponsel) yang menampilkan gambar terbit bila ada atau placeholder berborder dengan teks `No image` bila media belum ada/gagal dimuat; di atas `/indonesia-map.svg`, selalu tampilkan badge pill raised (gaya Gambar 3) memakai data CMS terbit atau dummy `🇮🇩 Software Engineer · Indonesia` bila belum terbit. Pastikan data CMS terbit tetap menggantikan semua dummy saat dipublikasikan, dan draft privat tidak bocor.
3. [Header & menu layar kecil <= 900px — referensi Gambar 2] Susun bar header menjadi 3 zona: kiri Logo, tengah blok compact Gambar 3 (badge + peta Indonesia yang skalanya menyesuaikan tinggi header dan aman tanpa overflow hingga 320 px; sembunyikan duplikat peta+badge di hero pada <= 900px), kanan tombol pill gelap `Let’s Talk` + tombol menu `Menu`/`Close` (minimal 44x44 px). Saat menu dibuka, tampilkan kartu dropdown mengambang sudut membulat (`bg-editorial-paper-raised`, shadow lembut, terbaca di mode terang & gelap) berisi link vertikal memakai tipografi proyek yang ada dan penanda titik halaman aktif, serta baris utilitas rapi di bawahnya (terpisah garis tipis) untuk switch `ID`/`EN` dan `ThemeToggle` dengan target sentuh >= 44 px dan aksesibilitas keyboard penuh (`aria-expanded`, `Escape`, focus return).
4. [Tes & verifikasi] Perbarui assertion regresi yang terdampak perpindahan `Let’s Talk` / peta mobile (`tests/api/project-order-delete.spec.ts`, `tests/api/wave-10.spec.ts`), dan tambah tes Playwright Wave 11 untuk kondisi fallback dummy (profil kosong), kondisi profil terbit, desktop 1440 px, tablet 768 px, ponsel 390 px & 320 px, terang/gelap, dan menu terbuka/tertutup tanpa horizontal overflow.

Ikuti coding-standards.md (functional programming, named arrow function, tanpa `any` manual, `try/catch` di boundary). Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run db:migrate:test`, `bun run test:api`, `bun run db:verify:restore`, dan `git diff --check`. Simpan screenshot verifikasi di `.tools/state/wave-11/` dan dokumentasikan di `docs/agents/wave-11-tukang-handoff.md`. Jangan commit, push, atau deploy; serahkan diff untuk audit mandor.
```

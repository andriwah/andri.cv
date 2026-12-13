# Wave 16 — Slicing Section 03 Tech Stack

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline: commit `e57f955` (Wave 15 lulus audit dan sudah di-commit lokal). Enam file SVG sumber milik Andri di `public/` tetap untracked dan tidak boleh diubah atau dihapus.

## Tujuan dan alasan

Mengganti Section `03` pada beranda publik (sebelumnya `.editorial-facts`: Pendidikan + chip Current stack yang hanya tampil jika profil terbit) menjadi tampilan daftar kategori **Tech Stack** bergaris horizontal mengikuti komposisi referensi visual Andri, namun dengan sistem tipografi, token warna editorial, serta copy orisinal ID/EN milik proyek ini. Wave ini berfokus pada **slicing visual dan responsivitas** menggunakan konten _Lorem ipsum_ sementara; integrasi ke schema/CMS/API ditunda ke wave terakhir setelah struktur visual dan konten final disepakati.

## Keputusan Andri yang sudah disetujui

1. **Pendidikan dikeluarkan dari beranda publik:** Bagian Pendidikan (_Education_) tidak lagi dirender di Section `03` beranda. Section `03` beranda fokus 100% pada tampilan Tech Stack; Section `04` tetap Contact.
2. **Slicing dulu, tanpa mengubah DB/CMS/API:** Tidak ada perubahan schema Drizzle, migrasi, `profileDraftSchema`, server API `/api/admin/profile*`, atau form editor `/admin/profile` pada wave ini. Integrasi API/CMS untuk kategori Tech Stack akan dikerjakan pada wave integrasi terakhir.
3. **Tampil langsung di Home (termasuk saat profil belum terbit):** Section `03` dirender pada `PublicHome` baik ketika `profile` masih `null` (kondisi DB development lokal saat ini) maupun ketika `profile` sudah terbit, termasuk saat preview profil (`isPreview`), sehingga layout dapat langsung ditinjau.
4. **Kicker & Judul (Opsi 1) dengan tipografi tema project:**
   - **Bahasa Indonesia (`id`):**
     - Kicker: `03 · KAPABILITAS TEKNIS`
     - Judul (`h2`): `Fondasi yang` _`saya andalkan.`_
   - **Bahasa Inggris (`en`):**
     - Kicker: `03 · TECHNICAL STACK`
     - Judul (`h2`): `Crafted with` _`the right tools.`_
   - Pola tipografi memakai token yang sudah ada di [src/styles.css](../../src/styles.css): frasa pembuka memakai bobot tegas sans editorial (`font-editorial-heavy`, `leading-editorial-display`, `tracking-editorial-about`), sedangkan frasa penutup memakai `font-editorial-serif font-normal italic` (`Georgia`) agar selaras dengan identitas editorial situs tanpa menambah font baru.
5. **Empat kategori baris mengikuti bahasa halaman:**
   - Baris 1: `Frontend` (`id`) / `Frontend` (`en`)
   - Baris 2: `Backend` (`id`) / `Backend` (`en`)
   - Baris 3: `Arsitektur & Kualitas` (`id`) / `Architecture & Quality` (`en`)
   - Baris 4: `Infra & Tools` (`id`) / `Infra & Tools` (`en`)
6. **Isi daftar tiap kategori:** Menggunakan **Lorem ipsum sementara** (5 frasa pendek per baris yang dipisahkan titik tengah `·`) selama tahap slicing, tidak menyalin daftar teknologi dari gambar referensi dan tidak menyamar sebagai klaim teknologi Andri.

## Scope dan batas pekerjaan

### Yang dikerjakan

1. **Komponen & tampilan Section `03` di [src/modules/profile/components/public-profile.tsx](../../src/modules/profile/components/public-profile.tsx):**
   - Gantikan section `.editorial-facts` lama dengan komponen section `03` khusus (named arrow function, mis. `TechStackSection`) menggunakan `<section id="stack" aria-labelledby="stack-title">`.
   - Susunan dari atas ke bawah:
     - **Kicker:** nomor `03` bertabular (`text-type-editorial-label tabular-nums text-editorial-accent`) dan label kategori uppercase (`KAPABILITAS TEKNIS` / `TECHNICAL STACK`) dengan warna `text-editorial-kicker` dan spasi huruf yang terbaca rapi.
     - **Judul `h2#stack-title`:** skala display editorial yang proporsional dengan `About` (`text-type-about-heading` / `text-type-home-section` responsif, `wrap-anywhere`), dengan kata penutup memakai `font-editorial-serif font-normal italic`.
     - **Tabel/daftar 4 baris:** setiap baris dipisahkan garis tipis `border-t border-editorial-rule` (ditambah `border-b border-editorial-rule` pada baris terakhir).
       - Desktop & tablet (`min-[761px]`): grid 2 kolom asimetris (`grid-cols-[minmax(11rem,0.32fr)_minmax(0,1fr)]` atau setara yang konsisten dengan kolom referensi), kolom kiri untuk nama kategori uppercase kecil (`text-type-editorial-label font-medium uppercase tracking-wider text-editorial-kicker`), kolom kanan untuk daftar item Lorem ipsum (`flex flex-wrap items-center gap-x-3 gap-y-1.5 font-medium text-editorial-ink`) dengan pemisah titik tengah `·` (`aria-hidden="true"` berwarna `text-editorial-muted` atau `text-editorial-rule`).
       - Mobile (`max-[760px]`): kolom kategori menumpuk rapi di atas daftar item dengan jarak vertikal nyaman dan tanpa horizontal overflow hingga lebar `320px`.
   - Gunakan **Tailwind CSS utility dan token `@theme` yang sudah ada** di [src/styles.css](../../src/styles.css). Jangan menambah selector CSS komponen baru ke `src/styles.css`.
   - Tidak ada motion/animasi baru (tetap menunggu wave motion terpisah).
2. **Lokalisasi UI melalui Paraglide ([messages/id.json](../../messages/id.json) & [messages/en.json](../../messages/en.json)):**
   - Tambahkan key pesan Paraglide untuk kicker, bagian judul upright + italic, label 4 kategori, dan dummy item Lorem ipsum bila dibutuhkan, lalu jalankan kompilasi Paraglide melalui `bun run typecheck`. Jangan mengedit file generated di `src/paraglide/` secara manual.
3. **Penyesuaian & penambahan tes Playwright di [tests/api/profile.spec.ts](../../tests/api/profile.spec.ts):**
   - Perbarui assertion lama di `tests/api/profile.spec.ts` yang sebelumnya mengharapkan `.editorial-facts-content` menampilkan `Example University` / `August 2022–February 2023` pada Home publik (karena Education sudah dikeluarkan dari Home). Pertahankan seluruh tes auth, isolasi draft, validasi form admin (termasuk input Education/Stack di `/admin/profile`), serta pengujian sparse contact.
   - Tambahkan assertion pada Home (`id` dan `en`, kondisi sebelum dan sesudah profil terbit, serta viewport `1440`, `768`, `390`, `320` px di mode terang & gelap) untuk memverifikasi:
     - Section `#stack` tampil lengkap beserta kicker `03`, judul Opsi 1 (termasuk bagian italic), dan 4 label kategori sesuai bahasa.
     - Isi Lorem ipsum muncul terpisah di tiap baris tanpa merender Education pada Home publik.
     - Tidak ada horizontal overflow (`scrollWidth <= innerWidth`) dan kontras/keterbacaan terjaga pada mode terang & gelap.

### Di luar cakupan (JANGAN disentuh)

- Schema database (`src/database/schema.ts`), migrasi `drizzle/`, `src/modules/profile/schemas.ts`, `profile.server.ts`, maupun UI/endpoint `/admin/profile` (`profile-admin-form.tsx`, `profile-details-fields.tsx`, dll.).
- Section Hero, `01` About, `02` Projects, dan `04` Contact (kecuali tidak ada regresi tata letak).
- Enam file `.svg` untracked milik Andri di `public/`.
- Motion/animasi, koleksi Bruno, atau konfigurasi deploy/VPS.

## Aturan kode, desain, dan verifikasi

- Ikuti [standar penulisan kode](./coding-standards.md): functional programming, named arrow function (`const fn = () => {}`), tipe TypeScript konkret tanpa `any` manual, tidak ada mutasi/side-effect tak perlu, dan komponen terpecah bersih.
- Pertahankan aksesibilitas: hierarki heading semantik (`h2#stack-title`), pemisah dekoratif `·` bertanda `aria-hidden="true"`, list semantik (`dl`/`ul` atau struktur baris yang bersih bagi pembaca layar), serta kontras warna terang/gelap yang aman.
- Periksa tampilan nyata di browser Chromium pada viewport **1440, 768, 390, dan 320 px**, bahasa **ID & EN**, serta **tema terang & gelap**; simpan tangkapan layar bukti di `.tools/state/wave-16/` (yang diabaikan Git).

## Pemeriksaan wajib dan serah terima

Jalankan seluruh perintah berikut setelah perubahan akhir dan laporkan hasil aktualnya di handoff:

- `bun run check`
- `bun run lint`
- `bun run typecheck`
- `bun run build`
- `bun run test:api` (suite penuh, harus lulus seluruhnya tanpa skip/relaksasi)
- `./scripts/rtk git diff --check`

Tulis serah terima di `docs/agents/wave-16-tukang-handoff.md` mengikuti [template handoff](./coder-tukang-handoff-template.md), berisi daftar file berubah, keputusan layout/tipografi, tautan screenshot `.tools/state/wave-16/` (1440/768/390/320 px, ID/EN, terang/gelap), hasil aktual seluruh gate, serta `git status --short --branch`. **Berhenti untuk audit mandor; jangan commit, push, atau deploy.**

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 16 pada branch codex/portfolio-rewrite (baseline e57f955). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, dan docs/agents/wave-16-handoff.md. Periksa git status dan diff lebih dulu; biarkan 6 file .svg untracked di public/ tetap utuh dan jangan ubah schema DB, migrasi, API/schema profil, maupun form /admin/profile.

Implementasikan slicing Section 03 (#stack) pada beranda publik (src/modules/profile/components/public-profile.tsx) menggantikan section .editorial-facts lama (Pendidikan + chip Current stack):
1. Keluarkan Pendidikan dari beranda publik; Section 03 fokus pada tampilan 4 baris Tech Stack dengan isi Lorem ipsum sementara, dan Section 04 tetap Contact.
2. Render Section 03 pada PublicHome baik saat profile belum terbit (null) maupun sudah terbit (serta saat isPreview), agar langsung tampil di beranda lokal.
3. Gunakan tipografi dan token tema dari src/styles.css (tanpa menambah selector CSS komponen baru ke src/styles.css):
   - Kicker: "03 · KAPABILITAS TEKNIS" (ID) / "03 · TECHNICAL STACK" (EN).
   - Judul h2#stack-title (Opsi 1): "Fondasi yang saya andalkan." (ID) / "Crafted with the right tools." (EN), dengan frasa pembuka memakai font-editorial-heavy + tracking/leading display tema dan frasa penutup ("saya andalkan." / "the right tools.") memakai font-editorial-serif font-normal italic.
   - Daftar 4 baris dipisahkan garis tipis border-editorial-rule: (1) Frontend / Frontend, (2) Backend / Backend, (3) Arsitektur & Kualitas / Architecture & Quality, (4) Infra & Tools / Infra & Tools. Kolom kiri label kategori uppercase kecil, kolom kanan 5 item Lorem ipsum pendek dipisahkan titik tengah "·" (aria-hidden="true"). Susun 2 kolom pada desktop/tablet dan bertumpuk rapi pada mobile tanpa horizontal overflow hingga 320px.
4. Simpan string ID/EN di messages/id.json dan messages/en.json (jangan edit src/paraglide/ secara manual).
5. Perbarui tests/api/profile.spec.ts: sesuaikan assertion lama yang mengecek Education pada .editorial-facts-content di Home publik sambil mempertahankan seluruh tes admin, draft isolation, validation, dan sparse contact; tambahkan assertion untuk Section 03 (tampil saat kosong maupun terbit, kicker/judul/4 kategori ID & EN, tidak ada Education di Home, 0 overflow pada 1440/768/390/320 px terang & gelap).

Verifikasi tampilan browser nyata di 1440, 768, 390, dan 320 px untuk ID/EN dan light/dark serta simpan screenshot di .tools/state/wave-16/. Jalankan bun run check, bun run lint, bun run typecheck, bun run build, bun run test:api (penuh), dan ./scripts/rtk git diff --check. Tulis laporan lengkap di docs/agents/wave-16-tukang-handoff.md sesuai template. Jangan commit, push, atau deploy; serahkan ke mandor untuk audit.
```

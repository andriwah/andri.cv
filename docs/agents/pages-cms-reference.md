# Referensi halaman dan CMS

Status: 8 Desember 2026, setelah Wave 27. Dokumen ini adalah rujukan **per halaman dan per field CMS**; ringkasan arsitektur ada di [inventaris project](./project-inventory.md), peta kode di [CONTEXT-MAP](../../CONTEXT-MAP.md). Jika dokumen ini dan kode berbeda, kode adalah sumber kebenaran dan dokumen harus diperbaiki.

## 1. Halaman publik

| Halaman        | URL                                        | Route                           | Akses/SEO                             | Data utama                    |
| -------------- | ------------------------------------------ | ------------------------------- | ------------------------------------- | ----------------------------- |
| Home           | `/id`, `/en`                               | `src/routes/index.tsx`          | publik, indexable                     | profil publik + proyek terbit |
| Projects       | `/id/projects`, `/en/projects`             | `src/routes/projects.index.tsx` | publik, indexable                     | semua proyek terbit           |
| Project detail | `/id/projects/:slug`, `/en/projects/:slug` | `src/routes/projects.$slug.tsx` | publik, indexable; 404 bila tidak ada | satu proyek terbit            |
| Jurnal         | `/id/jurnal`, `/en/journal`                | `src/routes/journal.index.tsx`  | publik, `noindex, nofollow`           | belum ada model konten        |
| 404            | path tidak dikenal                         | `src/routes/__root.tsx`         | `noindex, nofollow`                   | locale dari URL               |

### 1.1 Home

Urutan section dan sumbernya:

| Section         | Isi                                                                                         | Field/fallback                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigasi        | logo, Home/Projects/Jurnal, bahasa, tema, CTA “Mari Bicara”                                 | logo CMS; CTA memakai `contact.email`; CTA disabled bila email kosong/tidak valid                                                                    |
| Hero            | judul display, peta, badge identitas/negara/bendera, headline, intro, role/employer/periode | `homeDisplayTitle`, `homeMapMediaId`, `publicIdentity`, `publicCountry`, `countryFlagCode`, `headline`, `intro`, `role`, `employer`, `companyPeriod` |
| Dua gambar      | slot 4/12 dan 8/12                                                                          | `homeImageOneMediaId` + `homeImageOneAlt`; `homeImageTwoMediaId` + `homeImageTwoAlt`                                                                 |
| `01` About      | heading tetap, contribution, role, employer/periode, intro                                  | `contribution`, `role`, `employer`, `companyPeriod`, `intro`                                                                                         |
| `02` Projects   | deskripsi section + maksimal 4 kartu                                                        | `projectsDescription`; proyek terbit mengikuti `publishedSortOrder`; tidak tampil di preview admin                                                   |
| `03` Tech Stack | 4 baris kategori + item                                                                     | `techStack` (frontend/backend/architecture/infra), label dan item CMS                                                                                |
| `04` Experience | daftar periode/role/company/deskripsi                                                       | `experience`; urutan array CMS                                                                                                                       |
| `05` Contact    | heading besar tetap, subcopy, tombol                                                        | `contactButtons`, `cvMediaId`; email memengaruhi subcopy/nav                                                                                         |
| Footer          | tahun berjalan, nama, logo                                                                  | `name`; logo mengikuti header                                                                                                                        |

Fallback yang terlihat:

- `homeDisplayTitle`, `headline`, `role`, `employer`, `companyPeriod`, `logoText` kosong → `Lorem Ipsum` pendek.
- `intro`, `contribution`, `projectsDescription` kosong → paragraf Lorem panjang.
- `publicIdentity` default `Software Engineer`; `publicCountry` default `Indonesia`; flag default `ID`.
- Gambar kosong/gagal dimuat → wireframe `No image`; peta kosong/gagal → `/indonesia-map.svg`.
- Tech Stack kosong → 4 kategori dengan 5 item fallback per baris; label kategori dari messages bila label CMS kosong.
- Experience kosong → 3 entri fallback; field entri parsial memakai Lorem.
- Contact buttons kosong → 3 tombol default nonaktif (Email, GitHub, LinkedIn).
- Footer name kosong → `Andri Wahyudi`.

Perilaku preview: section Projects tidak dirender; URL media memakai `/api/admin/media/*`; halaman preview tetap `noindex`.

### 1.2 Projects index

- Kicker “Arsip proyek” + jumlah proyek; H1 display; deskripsi `projectsDescription` atau Lorem.
- Grid semua proyek terbit, bukan hanya 4; nomor posisi, judul/ringkasan per locale, cover/NoImage, link Website/GitHub hanya jika URL diisi dan toggle aktif.
- Empty state editorial bila belum ada proyek; alert unavailable bila database gagal.
- Skip link, navigation, footer, metadata/canonical/hreflang/OG.

### 1.3 Project detail

- Cover/NoImage, judul, ringkasan, link Website/GitHub (URL + toggle), body Tiptap, tautan “Semua proyek”, footer.
- Slug locale aktif; slug lama dapat redirect melalui `project_slug_history`.
- Proyek tidak ditemukan → `PublicMessageState` not-found; proyek tidak tersedia/DB gagal → state unavailable. Keduanya bukan halaman draft.
- Metadata memakai SEO title/description CMS atau fallback title/summary; canonical/hreflang/OG article.

### 1.4 Jurnal

- Halaman shell editorial: kicker, heading, empty state, links Home/Projects, footer.
- Belum ada tabel/editor/detail/publish artikel. `noindex, nofollow` sampai model disetujui.

### 1.5 404

- Full-screen terpusat, locale dari path, angka 404, heading/deskripsi, link Home/Projects. Tidak menampilkan detail admin/draft; `noindex, nofollow`.

## 2. Halaman admin

| Halaman        | URL                                          | Fungsi                      | Aksi utama                                                        |
| -------------- | -------------------------------------------- | --------------------------- | ----------------------------------------------------------------- |
| Login          | `/login`                                     | login owner                 | email/password; tidak ada signup publik                           |
| Dashboard      | `/admin`                                     | shell admin                 | menuju Profile/Projects                                           |
| Profil         | `/admin/profile`                             | edit seluruh profil + media | Save draft, Preview ID/EN, Publish, Unpublish, upload/hapus media |
| Preview profil | `/admin/profile/preview`                     | lihat draft ID/EN           | media draft; noindex                                              |
| Projects       | `/admin/projects`                            | daftar proyek               | buat, urutkan draft, simpan/apply urutan, hapus                   |
| Project baru   | `/admin/projects/new`                        | buat proyek                 | membuat baris draft lalu membuka editor                           |
| Editor proyek  | `/admin/projects/:projectId`                 | edit draft dua bahasa       | Save draft, Preview ID/EN, Publish, Unpublish, Delete, cover      |
| Preview proyek | `/admin/projects/:projectId/preview/:locale` | lihat draft per locale      | media draft; noindex                                              |

Semua route/endpoint admin memeriksa sesi dan `OWNER_USER_ID` di server; UI yang menyembunyikan tombol bukan kontrol keamanan.

### Urutan panel editor profil

`/admin/profile` merender panel dalam urutan ini:

1. Home/hero: judul display, deskripsi Projects, identitas publik, negara, flag, logo mode/teks/gambar terang-gelap, dua gambar Home + alt, peta.
2. Identitas dasar: `name`, `location`.
3. Terjemahan ID/EN: `headline`, `intro`, `role`, `contribution`.
4. Tech Stack (4 kategori).
5. Experience (daftar + urutkan).
6. Employment: `employer`, `companyPeriod`.
7. Contact links: email, LinkedIn, GitHub.
8. Contact buttons (daftar + urutkan + enabled).
9. CV media picker.
10. Aksi: Save, Preview, Publish, Unpublish.

Editor proyek merender: cover; Links (Website/GitHub + toggle); panel ID dan EN masing-masing berisi title, summary, slug, cover alt, SEO title/description, body; aksi Save, Preview ID/EN, Publish/Unpublish, Delete.

## 3. Field profil CMS

### 3.1 Identitas dan logo

| Field              | Aturan                            | Default/fallback                | Output publik                                |
| ------------------ | --------------------------------- | ------------------------------- | -------------------------------------------- |
| `name`             | maks 100; wajib saat publish      | footer fallback `Andri Wahyudi` | footer signature                             |
| `location`         | maks 120; wajib saat publish      | kosong                          | **tidak dirender saat ini**                  |
| `logoMode`         | `text`/`image`; default `text`    | `text`                          | header/footer                                |
| `logoText`         | maks 100                          | `Lorem Ipsum`                   | header/footer saat mode teks/fallback gambar |
| `logoLightMediaId` | UUID media `logo_image`; opsional | null                            | logo terang                                  |
| `logoDarkMediaId`  | UUID media `logo_image`; opsional | null                            | logo gelap                                   |

### 3.2 Hero dan Home

| Field                    | Aturan                                                              | Default/fallback     | Output publik        |
| ------------------------ | ------------------------------------------------------------------- | -------------------- | -------------------- |
| `homeDisplayTitle.id/en` | maks 64 per locale                                                  | Lorem pendek         | H1 hero              |
| `headline.id/en`         | maks 1200; wajib saat publish                                       | Lorem pendek         | headline hero        |
| `intro.id/en`            | maks 1200; wajib saat publish                                       | Lorem panjang        | intro hero dan About |
| `publicIdentity.id/en`   | maks 80; wajib saat publish                                         | `Software Engineer`  | badge identitas      |
| `publicCountry.id/en`    | maks 80; wajib saat publish                                         | `Indonesia`          | badge negara         |
| `countryFlagCode`        | enum 14 negara; default `ID`                                        | `ID`                 | bendera badge        |
| `homeImageOneMediaId`    | UUID media `home_image`; opsional                                   | null → NoImage       | gambar Home 1        |
| `homeImageTwoMediaId`    | UUID media `home_image`; opsional; tidak boleh sama dengan gambar 1 | null → NoImage       | gambar Home 2        |
| `homeImageOneAlt.id/en`  | maks 180; wajib bila gambar 1 diisi                                 | kosong               | alt gambar 1         |
| `homeImageTwoAlt.id/en`  | maks 180; wajib bila gambar 2 diisi                                 | kosong               | alt gambar 2         |
| `homeMapMediaId`         | UUID media `home_image`; opsional                                   | `/indonesia-map.svg` | peta hero            |

### 3.3 About, pekerjaan, Projects

| Field                       | Aturan                        | Default/fallback | Output publik                         |
| --------------------------- | ----------------------------- | ---------------- | ------------------------------------- |
| `contribution.id/en`        | maks 1200; wajib saat publish | Lorem panjang    | lead About                            |
| `role.id/en`                | maks 120; wajib saat publish  | Lorem pendek     | role hero/About                       |
| `employer`                  | maks 120; wajib saat publish  | Lorem pendek     | employer hero/About                   |
| `companyPeriod.id/en`       | maks 80; wajib saat publish   | Lorem pendek     | periode kerja                         |
| `projectsDescription.id/en` | maks 1200                     | Lorem panjang    | deskripsi section Projects Home/index |

### 3.4 Tech Stack

`techStack` adalah tuple tepat 4 baris: `frontend`, `backend`, `architecture`, `infra`.

| Field                     | Aturan                                       | Default/fallback             |
| ------------------------- | -------------------------------------------- | ---------------------------- |
| `techStack[].label.id/en` | maks 80                                      | label kategori dari messages |
| `techStack[].items`       | array string, tiap item maks 60, maks 8      | 5 item fallback per kategori |
| `id`                      | literal kategori, tidak dapat diubah dari UI | tetap 4 kategori             |

### 3.5 Experience

`experience` array maks 12; urutan tombol naik/turun disimpan sebagai urutan array.

| Field               | Aturan               | Default/fallback |
| ------------------- | -------------------- | ---------------- |
| `id`                | string unik maks 100 | dibuat editor    |
| `period.id/en`      | maks 80              | Lorem pendek     |
| `role.id/en`        | maks 120             | Lorem pendek     |
| `company.id/en`     | maks 120             | Lorem pendek     |
| `description.id/en` | maks 1200            | Lorem panjang    |

Jika array kosong, publik memakai 3 entri fallback. Field parsial memakai fallback per field.

### 3.6 Contact dan CV

| Field              | Aturan                                          | Default/fallback  | Output publik                                                 |
| ------------------ | ----------------------------------------------- | ----------------- | ------------------------------------------------------------- |
| `contact.email`    | kosong atau email valid maks 254                | kosong            | CTA navigasi “Mari Bicara” (`mailto:`); kosong → CTA disabled |
| `contact.linkedin` | kosong atau URL `https://linkedin.com/...`      | kosong            | **tidak dirender langsung saat ini**                          |
| `contact.github`   | kosong atau URL `https://github.com/...`        | kosong            | **tidak dirender langsung saat ini**                          |
| `contactButtons`   | maks 6; lihat aturan di bawah                   | 3 tombol disabled | section Contact                                               |
| `cvMediaId`        | UUID media `cv_pdf`; wajib bila tombol CV aktif | null              | href tombol CV                                                |

Aturan `contactButtons`:

- Field: `id` (maks 100), `label.id/en` (maks 80), `kind` (`email/github/linkedin/cv/custom`), `href` (maks 300), `enabled`.
- `enabled` false → tetap tampil sebagai tombol disabled.
- Email harus alamat email valid; GitHub harus `https://github.com/...`; LinkedIn harus `https://linkedin.com/...`; custom harus URL https; CV memakai `cvMediaId`.
- Tombol pertama memakai gaya primary; link eksternal membuka tab baru dengan `rel="noreferrer"`.
- Publish gagal bila tombol aktif tidak valid atau CV aktif tanpa CV.

## 4. Field proyek CMS

| Field                                     | Aturan                                                       | Default/fallback      | Output publik                       |
| ----------------------------------------- | ------------------------------------------------------------ | --------------------- | ----------------------------------- |
| `coverMediaId`                            | UUID media `project_image`; opsional                         | null → NoImage        | cover Home/detail/index             |
| `websiteUrl`                              | maks 300; kosong atau URL https                              | kosong → tidak tampil | link Website                        |
| `githubUrl`                               | maks 300; kosong atau `https://github.com/...`               | kosong → tidak tampil | link GitHub                         |
| `showWebsite`                             | boolean; default true                                        | true                  | tampil hanya jika URL ada + true    |
| `showGithub`                              | boolean; default true                                        | true                  | tampil hanya jika URL ada + true    |
| `id.title` / `en.title`                   | maks 120; wajib publish                                      | kosong                | judul kartu/detail/SEO fallback     |
| `id.summary` / `en.summary`               | maks 320; wajib publish                                      | kosong                | ringkasan kartu/detail/SEO fallback |
| `id.slug` / `en.slug`                     | maks 80; huruf kecil/angka/tanda hubung; wajib publish; unik | kosong                | URL detail per locale               |
| `id.coverAlt` / `en.coverAlt`             | maks 160; wajib bila cover ada                               | kosong                | alt cover                           |
| `id.seoTitle` / `en.seoTitle`             | maks 70; opsional                                            | title                 | metadata title                      |
| `id.seoDescription` / `en.seoDescription` | maks 160; opsional                                           | summary               | metadata description                |
| `id.body` / `en.body`                     | Tiptap doc; wajib publish berisi konten tertulis             | dokumen kosong        | body artikel                        |
| `sortOrder` / `publishedSortOrder`        | integer dari urutan admin                                    | urutan pembuatan      | maks 4 Home; semua di index         |

Body Tiptap yang diterima: `doc`, `paragraph`, `heading` level 2/3, `text`, `bulletList`, `orderedList`, `listItem`, `blockquote`, `hardBreak`, `horizontalRule`, `codeBlock`; mark `bold`, `italic`, `strike`, `code`, `link` dengan href http/https/mailto/relative. Kedalaman node maks 20; HTML mentah tidak disimpan.

Publish proyek mensyaratkan kedua locale memiliki title, summary, slug, body berisi, dan coverAlt bila cover dipasang; slug harus unik dan tidak bertabrakan dengan riwayat slug. SEO title/description opsional.

## 5. Media

| Kind            | Dipakai untuk                   | Batas                                                  |
| --------------- | ------------------------------- | ------------------------------------------------------ |
| `project_image` | cover proyek                    | JPG/PNG/WebP, maks 5 MiB, 24 juta piksel, 6000 px/sisi |
| `cv_pdf`        | CV                              | PDF maks 10 MiB dengan signature valid                 |
| `logo_image`    | logo header/footer terang/gelap | aturan gambar                                          |
| `home_image`    | dua gambar Home dan peta        | aturan gambar                                          |

Byte disimpan di `UPLOAD_DIR_DEV`/`UPLOAD_DIR_TEST`; metadata di `media_assets`. Media draft diakses lewat `/api/admin/media/:id`; media publik hanya lewat `/api/media/:id` setelah direferensikan publikasi. Cleanup yatim: `bun run media:cleanup-orphans --dry-run` (hanya `andri_dev`, file tidak direferensikan >24 jam).

## 6. Aksi CMS dan efeknya

| Aksi              | Efek                                                                                |
| ----------------- | ----------------------------------------------------------------------------------- |
| Save draft profil | menulis `profile_drafts`; publik tidak berubah                                      |
| Publish profil    | validasi field wajib + media, lalu salin ke `profile_publications` secara transaksi |
| Unpublish profil  | publik kembali ke fallback/empty state                                              |
| Save draft proyek | menulis `project_drafts`, cover/link draft; publik tidak berubah                    |
| Publish proyek    | validasi dua locale, slug, body; salin ke `project_publications` + kolom published  |
| Unpublish proyek  | proyek keluar dari list/detail publik                                               |
| Urutkan proyek    | menyimpan `sortOrder`; apply order memindahkan ke `publishedSortOrder`              |
| Hapus proyek      | soft delete dua langkah; media tidak lagi direferensikan                            |
| Preview           | membaca draft + media admin; noindex; Projects tidak tampil di preview profil       |

## 7. Bukti tes per area

- Profil/Home/About/Tech Stack/Experience/Contact: `tests/api/profile.spec.ts`, `tests/api/wave-10.spec.ts`, `wave-12.spec.ts`, `wave-16.spec.ts`–`wave-21.spec.ts`, `wave-24.spec.ts`, `wave-25.spec.ts`.
- Projects/index/detail/order/link: `tests/api/projects.spec.ts`, `project-order-delete.spec.ts`, `wave-23.spec.ts`.
- Jurnal/404: `tests/api/wave-26.spec.ts`.
- CMS featured removal/admin stability: `tests/api/wave-27.spec.ts`.
- Media/SEO/auth: `media.spec.ts`, `media-restart.spec.ts`, `seo.spec.ts`, `auth.spec.ts`.
- Suite penuh saat ini **43 tes**; final regresi 3× + isolated Home 3×.

## 8. Catatan yang belum ditutup

- `location` dan `contact.linkedin`/`contact.github` disimpan dan divalidasi, tetapi **belum dirender** di halaman publik. Kontak publik saat ini memakai `contactButtons` dan `contact.email` untuk CTA navigasi. Ini kandidat cleanup atau penyambungan ke UI pada wave berikutnya, bukan blocker dokumentasi.
- Jurnal belum memiliki model konten/editor/detail; hanya empty state.
- Motion, deployment/VPS, dan konten personal final masih menunggu keputusan.

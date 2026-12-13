# Arsitektur portfolio — keadaan implementasi

Status: 8 Desember 2026, setelah Wave 27. Ini **keadaan kode** setelah Wave 1–27, bukan lagi struktur target. Daftar halaman/fitur lengkap ada di [inventaris project](./project-inventory.md); aturan perubahan ada di [standar kode](./coding-standards.md).

## Struktur

```text
public/                     # favicon, fonts, indonesia-map.svg
src/
├── routes/                 # halaman publik/admin + endpoint HTTP
├── modules/
│   ├── auth/               # Better Auth, sesi, owner access
│   ├── profile/            # profil, hero, About, tech stack, experience, contact, footer
│   ├── projects/           # daftar/detail, CMS proyek, urutan, link, body
│   ├── media/              # upload, validasi, metadata, media picker
│   ├── seo/                # metadata, sitemap/robots, konfigurasi origin
│   └── theme/              # theme toggle dan persistensi
├── components/
│   ├── ui/                 # komponen dasar shadcn/Base UI
│   └── public-message-state.tsx, no-image-placeholder.tsx
├── database/               # schema Drizzle, koneksi server
├── integrations/filesystem # adapter storage lokal
├── lib/                    # editorial classes, utilitas bersama
├── paraglide/              # generated; jangan edit manual
├── routeTree.gen.ts        # generated; jangan edit manual
├── router.tsx, server.ts, styles.css
drizzle/                    # migrasi SQL + metadata
tests/api/                  # Playwright HTTP/browser
tests/fixtures/             # akun/state test
scripts/                    # auth, DB, media, RTK/TE
docs/                       # brief, panduan, wave/audit, inventaris
```

## Batas modul

- **Profile** memiliki content JSON profil, schema Zod, form admin, komponen Home publik, preview, dan server save/publish. Media references profil berada di kolom tabel, bukan content JSON.
- **Projects** memiliki schema, editor admin, draft/publikasi, urutan, daftar/detail publik, link Website/GitHub + toggle. Home hanya membaca proyek terbit dan membatasi 4; halaman `/projects` memuat semua.
- **Media** memiliki aturan upload/kind/ukuran, metadata DB, adapter filesystem, media picker, dan pengecekan referensi sebelum hapus. `home_image` juga dipakai untuk peta.
- **Auth** hanya satu owner; signup publik ditutup. Setiap endpoint admin memeriksa sesi dan owner di server.
- **SEO/theme** dipakai lintas route; konten teks UI tetap di `messages/`.
- Kode bersama hanya di `components/ui`/`lib` jika benar-benar dipakai lintas modul; komponen editorial proyek tetap di modul proyek.

## Data

- `profile_drafts`/`profile_publications`: `content` JSON + `cv_media_id`, `logo_light_media_id`, `logo_dark_media_id`, `home_image_one_media_id`, `home_image_two_media_id`, `home_map_media_id`.
- Content JSON profil: identitas, hero, logo, dua gambar + alt, About (`contribution`, `role`, `companyPeriod`, `intro`), `projectsDescription`, `techStack` (4 kategori), `experience`, `contactButtons`, contact email/LinkedIn/GitHub. Field lama `education`, `stack`, `fullStackSince` sudah dihapus.
- `projects`: published, sort/published sort, cover draft/published, website/github draft/published + show toggles. `featured`/`published_featured` sudah dihapus (migrasi `0015_melodic_spiral`); Home sepenuhnya memakai urutan CMS.
- `project_drafts`/`project_publications`: terjemahan ID/EN, slug, body Tiptap, cover alt, SEO. `project_slug_history` menyimpan redirect.
- `media_assets`: kind `project_image`, `cv_pdf`, `logo_image`, `home_image`; byte di filesystem runtime.
- `site_settings`, tabel Better Auth.

## Server dan browser

- Koneksi DB, credential, query Drizzle, dan storage privat hanya server.
- Loader/server function menjembatani halaman; endpoint admin eksplisit ada di `src/routes/api/admin/`.
- Draft dan publikasi terpisah; preview admin membaca draft, publik hanya membaca snapshot terbit.
- Jangan mengimpor `src/database/db.server.ts` ke komponen browser.
- Otorisasi/validasi server wajib meski UI admin menyembunyikan tombol.

## State dan UI

- Tanpa Zustand/Redux; state lokal React, URL (locale/slug), dan server.
- Halaman publik memakai sistem editorial: token `@theme`, heading display, kicker, garis `editorial-rule`, `PublicFooter`, `NoImagePlaceholder`, `PublicMessageState`.
- Admin memakai shadcn/Base UI dan form TanStack; editor proyek memakai Tiptap.
- Motion belum ada; state dasar fokus/hover/error tetap. Skill GSAP sudah dihapus pada pembersihan 13 Desember; dependency motion/GSAP belum ditambahkan.

## Akses dan SEO

- Admin hanya owner; login `/login`; noindex untuk admin/preview/Jurnal/404.
- Publik: Home, Projects index/detail, Jurnal empty; metadata/canonical/hreflang/OG; sitemap/robots mengikuti konfigurasi origin.
- Media privat tidak disajikan lewat `/api/media/:id` sampai direferensikan publikasi.

## Storage dan lingkungan

- PostgreSQL lokal via Docker Compose; database dev `andri_dev`, test `andri_test`.
- Upload dev/test di root terpisah dari checkout/build; backup database + upload berpasangan.
- Target produksi VPS belum dispesifikasikan; provisioning/deployment bukan bagian wave saat ini.

## Verifikasi

Perubahan mengikuti [standar kode](./coding-standards.md). Gate minimum: lint (`--max-warnings=0`), typecheck, build, Prettier, test Playwright relevan/full, `git diff --check`; perubahan migrasi juga `db:migrate:test`/dev dan `db:generate`. Final regresi memakai suite penuh 3× + isolated Home 3×.

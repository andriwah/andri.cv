# andri.cv

[Bahasa Indonesia](#bahasa-indonesia) · [English](#english)

## Bahasa Indonesia

`andri.cv` adalah web portofolio pribadi saya sebagai software engineer. Situs menampilkan profil, pengalaman, teknologi, dan proyek dalam Bahasa Indonesia dan Inggris, serta CMS privat untuk memperbarui konten tanpa mengubah source.

**Halaman publik**

- `/id`, `/en` — beranda editorial: Hero, `01` About, `02` Projects (maksimal 4 kartu), `03` Tech Stack, `04` Experience, `05` Contact, footer.
- `/id/projects`, `/en/projects` — semua proyek terbit.
- `/id/projects/:slug`, `/en/projects/:slug` — detail proyek dengan cover/NoImage, link Website/GitHub, dan body artikel.
- `/id/jurnal`, `/en/journal` — halaman Jurnal; saat ini empty state karena model artikel belum dibuat.
- 404 terpusat untuk path tidak dikenal/proyek tidak ditemukan.

**Fitur utama**

- Dua bahasa (ID/EN), theme terang/gelap, SEO (metadata, hreflang, OG, sitemap, robots), serta noindex untuk admin/preview/Jurnal/404.
- Profil CMS: hero, logo teks/gambar, peta Indonesia, dua gambar Home, About, deskripsi Projects, Tech Stack 4 kategori, Experience, Contact buttons (termasuk CV), dan footer signature.
- Projek CMS: dua bahasa, draft/preview/publish, urutan Home, cover, link Website/GitHub dengan toggle, SEO, body Tiptap, dan halaman daftar semua proyek.
- Media lokal: cover, CV, logo, gambar Home, peta; file privat hanya disajikan setelah direferensikan publikasi.
- Fallback teknis: Lorem untuk teks kosong, wireframe `No image` untuk gambar kosong, dan `/indonesia-map.svg` untuk peta.

**Stack:** TanStack Start, React, TypeScript, Bun, Tailwind CSS, shadcn/ui, Base UI, Tiptap, PostgreSQL, Drizzle, Better Auth, Paraglide JS, Playwright.

## English

`andri.cv` is my personal portfolio as a software engineer. It presents my profile, experience, stack, and projects in Indonesian and English, with a private CMS for updating content without changing the source.

**Public pages**

- `/id`, `/en` — editorial home: Hero, `01` About, `02` Projects (at most 4 cards), `03` Tech Stack, `04` Experience, `05` Contact, footer.
- `/id/projects`, `/en/projects` — every published project.
- `/id/projects/:slug`, `/en/projects/:slug` — project detail with cover/NoImage, Website/GitHub links, and article body.
- `/id/jurnal`, `/en/journal` — Journal page; currently an empty state because the article model is not built yet.
- A centered 404 for unknown paths/missing projects.

**Main features**

- Bilingual ID/EN, light/dark theme, SEO (metadata, hreflang, OG, sitemap, robots), and noindex for admin/preview/Journal/404.
- Profile CMS: hero, text/image logo, Indonesia map, two Home images, About, Projects description, four Tech Stack categories, Experience, Contact buttons (including CV), and footer signature.
- Project CMS: bilingual content, draft/preview/publish, Home order, cover, Website/GitHub links with show toggles, SEO, Tiptap body, and an all-projects page.
- Local media: covers, CV, logo, Home images, map; private files are served only after publication references them.
- Technical fallbacks: Lorem for empty text, `No image` wireframe for empty images, and `/indonesia-map.svg` for the map.

**Stack:** TanStack Start, React, TypeScript, Bun, Tailwind CSS, shadcn/ui, Base UI, Tiptap, PostgreSQL, Drizzle, Better Auth, Paraglide JS, Playwright.

## Menjalankan lokal · Run locally

Anda memerlukan Bun 1.4.4, Node.js 22+, dan Docker Compose. · You need Bun 1.4.4, Node.js 22+, and Docker Compose.

```bash
if [ -e .env.local ]; then
  echo '.env.local already exists; leaving it unchanged.'
else
  (umask 077; cp --no-clobber .env.example .env.local)
fi
chmod 600 .env.local

bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun run dev --host 127.0.0.1
```

Buka `http://127.0.0.1:3000`. Untuk CMS pada database lokal baru, provision owner dan isi `OWNER_USER_ID` sesuai [setup lengkap](docs/guides/local-a-to-z.md). Pada database baru, halaman publik tampil dengan fallback sampai konten diterbitkan.

Open `http://127.0.0.1:3000`. For the CMS on a new local database, provision an owner and set `OWNER_USER_ID` per the [full setup guide](docs/guides/local-a-to-z.md). On a new database, public pages show fallbacks until content is published.

## Verifikasi · Verification

```bash
bun run lint
bun run typecheck
bun run build
bun run test:api
bunx prettier --check .
```

Suite penuh berisi **43 tes** dan memakai database/upload test `andri_test`, bukan data development. Final regresi di wave terakhir menjalankan suite penuh **3×** dan isolated Home **3×**. · The full suite has **43 tests** and uses the `andri_test` database/upload, not development data. The latest final regression ran the full suite 3× and isolated Home 3×.

## Dokumentasi · Documentation

- [Inventaris project — halaman, fitur, CMS, data](docs/agents/project-inventory.md)
- [Referensi halaman dan CMS per field](docs/agents/pages-cms-reference.md)
- [Rencana induk · Master plan](docs/agents/portfolio-master-plan.md)
- [Setup lokal lengkap · Full local setup](docs/guides/local-a-to-z.md)
- [Peta kode · Code map](CONTEXT-MAP.md)
- [Development](docs/guides/development.md)
- [Pengujian · Testing](docs/guides/testing.md)
- [Bruno API](docs/guides/bruno-local.md)
- [Library dan tool · Libraries and tools](docs/guides/libraries.md)
- [Folder dan konfigurasi · Folders and configuration](docs/guides/folders-and-config.md)
- [Arsip wave/audit agen · Agent wave/audit archive](docs/agents/README.md)

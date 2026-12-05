# andri.cv

[Bahasa Indonesia](#bahasa-indonesia) · [English](#english)

## Bahasa Indonesia

`andri.cv` adalah web portofolio pribadi saya sebagai software engineer. Saya berbagi profil, pengalaman, dan proyek yang saya pilih untuk ditampilkan, sambil memberi konteks tentang apa yang saya bangun dan bagaimana saya mengerjakannya.

> Situs ini saya bangun agar ceritanya bisa terus berkembang. Profil dan detail proyek dapat ditulis dalam Bahasa Indonesia dan Inggris. Draft saya kelola melalui CMS privat, ditinjau lewat preview privat, lalu diterbitkan saat siap. Saya dapat memperbarui situs tanpa mengubah source untuk setiap cerita baru.

Yang didukung situs ini:

- Profil dan detail proyek berbahasa Indonesia dan Inggris.
- CMS privat untuk menyimpan draft, meninjau preview, dan menerbitkan konten.
- Pengelolaan media serta dasar SEO untuk halaman publik.

## English

`andri.cv` is my personal portfolio website, where I share my work as a software engineer—my profile, experience, and the projects I choose to feature. I want to give context to what I build and how I approach my work.

> I built the site so its stories can grow with my work. My profile and project details can be written in Indonesian and English. I manage drafts in a private CMS, review each draft in a private preview, and publish them when they are ready. I can update the site without changing its source for each new story.

What the site supports:

- Bilingual profile and project details.
- A private CMS for saving drafts, reviewing previews, and publishing content.
- Media management and foundational SEO for public pages.

## Teknologi · Stack

| Bagian · Area                                            | Teknologi · Technologies                           |
| -------------------------------------------------------- | -------------------------------------------------- |
| Aplikasi · App                                           | TanStack Start, React, TypeScript, Bun             |
| Tampilan dan editor · UI and editor                      | Tailwind CSS, shadcn/ui, Base UI, Tiptap           |
| Data, autentikasi, dan bahasa · Data, auth, and language | PostgreSQL, Drizzle ORM, Better Auth, Paraglide JS |
| Pengujian · Testing                                      | Playwright                                         |

## Menjalankan lokal · Run locally

Untuk menjalankan aplikasi, Anda memerlukan Bun 1.4.4, Node.js versi 22 atau lebih baru, dan Docker Compose.

To run the app, you need Bun 1.4.4, Node.js 22 or later, and Docker Compose.

Jalankan dari root repository. Langkah ini menyalin template hanya jika `.env.local` belum ada; setelah itu, isi placeholder secara lokal sebelum memulai layanan. Jangan menimpa atau membagikan file env tersebut.

Run these commands from the repository root. The template is copied only when `.env.local` does not exist; fill in its placeholders locally before starting services. Do not overwrite or share the env file.

```bash
if [ -e .env.local ]; then
  echo '.env.local already exists; leaving it unchanged.'
else
  (umask 077; cp --no-clobber .env.example .env.local)
fi
chmod 600 .env.local
```

Isi placeholder `.env.local` secara lokal sebelum menjalankan app. · Fill in `.env.local` placeholders locally before starting the app.

```bash
bun install --frozen-lockfile
bun run db:up
bun run db:migrate
bun run dev --host 127.0.0.1
```

Buka `http://127.0.0.1:3000`. Untuk menggunakan CMS pada database lokal baru, provision akun owner dan isi `OWNER_USER_ID` di `.env.local` sesuai [panduan setup lengkap](docs/guides/local-a-to-z.md). Akun owner tidak diperlukan untuk melihat halaman publik.

Open `http://127.0.0.1:3000`. To use the CMS with a new local database, provision an owner account and set `OWNER_USER_ID` in `.env.local` as described in the [full setup guide](docs/guides/local-a-to-z.md). An owner account is not needed to view public pages.

Pada database baru, halaman publik belum menampilkan konten; konten akan muncul setelah diterbitkan melalui CMS.

On a new database, public pages have no content yet; content appears after it is published through the CMS.

## Dokumentasi · Documentation

- [Setup lokal lengkap · Full local setup](docs/guides/local-a-to-z.md)
- [Peta kode · Code map](CONTEXT-MAP.md)
- [Development](docs/guides/development.md)
- [Pengujian · Testing](docs/guides/testing.md)
- [Bruno API](docs/guides/bruno-local.md)
- [Library dan tool · Libraries and tools](docs/guides/libraries.md)
- [Folder dan konfigurasi · Folders and configuration](docs/guides/folders-and-config.md)

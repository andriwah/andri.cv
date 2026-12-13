# Rencana induk portfolio Andri

Status: 8 Desember 2026. Wave 1–27 sudah diimplementasikan dan lulus audit lokal; commit sumber terbaru setelah Wave 27 dapat dilihat di `git log`. Keadaan kode yang detail ada di [inventaris project](./project-inventory.md). Ini **bukan** persetujuan konten personal, motion, atau deployment. Pre-motion hygiene selesai; motion adalah langkah berikutnya.

## Tujuan

Bangun ulang portfolio Andri Wahyudi sebagai Software Engineer: profil, pengalaman, tech stack, daftar/detail proyek, kontak, dua bahasa, CMS privat satu owner, SEO, dan desain editorial dengan KAJO sebagai referensi komposisi. Pendidikan dikeluarkan dari beranda/CMS publik dan cukup tersedia di CV. Rolling Stone/Thrasher tetap referensi verbal, bukan copy atau aset.

## Keputusan yang sudah disetujui

| Area            | Keputusan saat ini                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| Framework       | TanStack Start + React 19 + TypeScript                                                                              |
| Package manager | Bun, lockfile `bun.lock`                                                                                            |
| Tampilan publik | Tailwind CSS 4 + token `@theme` + CSS fondasi; sistem editorial Home                                                |
| UI admin        | shadcn/ui + Base UI sesuai kebutuhan                                                                                |
| Form/validasi   | TanStack Form + Zod; validasi server tetap wajib                                                                    |
| Editor proyek   | Tiptap core + StarterKit                                                                                            |
| Database        | PostgreSQL + Drizzle ORM + Drizzle Kit                                                                              |
| Autentikasi     | Better Auth email/password; satu owner; signup publik ditutup                                                       |
| Bahasa          | Paraglide ID/EN; konten CMS dan slug proyek dua bahasa                                                              |
| Halaman publik  | Home, Projects index/detail, Jurnal empty, 404; About adalah section Home, bukan route                              |
| Konten Home     | Hero, logo CMS, peta, dua gambar, About, Projects (maks 4), Tech Stack, Experience, Contact, footer                 |
| CMS profil      | Hero/identity/flag/logo/peta/gambar/About/Projects description/Tech Stack/Experience/Contact buttons/CV             |
| CMS proyek      | Draft/preview/publish, cover, dua bahasa, body, SEO, link Website/GitHub + toggle, urutan, hapus                    |
| Media           | Filesystem lokal; metadata DB; privat sebelum publish; backup DB + upload berpasangan                               |
| SEO             | Metadata/canonical/hreflang/OG/sitemap/robots; noindex admin/preview/Jurnal/404                                     |
| Fallback        | Teks kosong → Lorem; gambar kosong → wireframe `No image`; peta → `/indonesia-map.svg`; Contact → 3 tombol disabled |
| Testing         | Playwright untuk HTTP/browser; database/upload `andri_test`; gate final suite 3× + isolated Home 3×                 |
| Motion          | **Belum diimplementasikan**. Skill GSAP resmi terpasang; dependency/wave motion menunggu keputusan Andri            |
| Deployment      | VPS adalah arah, tetapi provisioning/domain/SSL/backup/monitoring belum dispesifikasikan atau dikerjakan            |

## Fitur versi saat ini

- Publik: Home editorial dua bahasa, Projects (semua di index; maks 4 di Home), detail artikel, Jurnal empty state, 404 terpusat, tema terang/gelap, SEO, media, kontak.
- Admin privat: satu owner, editor profil lengkap, editor proyek dua bahasa, draft, preview privat, publish/unpublish, urutan proyek, hapus dua langkah, upload media/CV.
- Data: `profile_drafts`/`profile_publications`, `projects` + `project_drafts`/`project_publications`, `project_slug_history`, `media_assets`, auth, `site_settings`.
- Fallback teknis membuat halaman publik tetap terbaca saat data CMS kosong; fallback bukan konten final.
- Jurnal: hanya shell/empty state; belum ada model artikel/editor/publikasi.
- Motion: belum ada; halaman memakai state dasar focus/hover/error.

## Riwayat implementasi

Detail per wave dan audit ada di [indeks agen](./README.md). Ringkas:

- Wave 1–9: fondasi TanStack/Bun, database/Drizzle, auth owner, draft/publish proyek, profil bilingual, media/CV, SEO, urutan/hapus, regresi lokal.
- Wave 10–11: identitas CMS, tema, Home editorial, hero/gallery/header.
- Wave 12–14: About Home, hapus `/about`, peta, Projects Home.
- Wave 15–18: Tailwind migration, Tech Stack Section 03, kicker/tipografi, split komponen.
- Wave 19–21: Experience, Contact CTA, footer signature.
- Wave 22–26: integrasi CMS hero/logo/peta/About, Projects links/order, Tech Stack/Experience CMS, Contact buttons CMS, Projects/Jurnal/404 + copy audit/cleanup.
- Wave 27: pre-motion hygiene **LULUS** — Prettier/ESLint bersih, Zod `z.email()`, split komponen, hapus `featured` + migrasi `0015`, dependency patch/minor.

## Keputusan dan bahan yang masih terbuka

1. **Persetujuan konten:** copy final ID/EN, bahasa utama/fallback, proyek yang layak dipublikasikan, kontribusi pribadi, hasil/izin publikasi, dan tautan. Baca [kesiapan konten](../archive/agents-legacy/portfolio-content-readiness.md).
2. **Aset dan kontak:** foto profil, screenshot proyek aman, CV PDF final, email/LinkedIn/GitHub aktif, nomor/WhatsApp, domain produksi.
3. **Motion:** jenis gerak, halaman, intensitas, reduced-motion, performa, dan dependency (GSAP sudah tersedia sebagai skill, belum dependency).
4. **Jurnal:** model konten, editor, draft/publish, detail route, dan media.
5. **Operasional produksi:** ukuran VPS, domain/SSL, secret, storage persisten, backup terjadwal, monitoring, migrasi/cutover, deployment.
6. **Cleanup lanjutan:** major dependency trial (ESLint 10/TypeScript 7/dll.) dan evaluasi `shadcn`/dependensi lain. `featured` sudah dihapus pada Wave 27; patch/minor baru (`lucide` 1.89, `vite` 8.4.2, `@inquirer` 8.8.2) masuk backlog dependency.

## Proses kerja dan commit

- Mandor: analisis, grooming, keputusan teknis, wave/handoff, audit, dokumentasi Markdown, dan commit lokal setelah audit **LULUS**.
- Tukang: perubahan source, migrasi, tes, UI; mengikuti [standar kode](./coding-standards.md), skill coder-tukang, dan handoff.
- Satu wave harus bisa diaudit dan utuh sebagai hasil pengguna. Setiap plan berakhir dengan prompt siap kirim; setiap audit gagal berakhir dengan prompt revisi.
- Push, PR, dan deployment hanya atas instruksi terpisah Andri. Izin commit tidak mencakup push/deploy.

## Dokumen pendukung

- [Inventaris project](./project-inventory.md) dan [referensi halaman/CMS](./pages-cms-reference.md)
- [Indeks agen](./README.md)
- [Arsitektur](./portfolio-architecture.md)
- [Brief konten](./portfolio-content-brief.md) dan [kesiapan konten](../archive/agents-legacy/portfolio-content-readiness.md)
- [Brief desain](./portfolio-design-brief.md)
- [Standar kode](./coding-standards.md)
- [Pola kerja mandor](./mandor-workflow.md)
- [Rencana integrasi CMS](../archive/agents-legacy/portfolio-cms-integration-plan.md)
- [Audit copy publik](../archive/agents-legacy/portfolio-copy-audit.md)
- [Audit pre-motion](../archive/agents-legacy/pre-motion-audit-2026-12-08.md) dan [audit Wave 27](../archive/agents-legacy/wave-27-audit.md)

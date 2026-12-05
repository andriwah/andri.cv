# Handoff tukang — Wave 10

Tanggal: 5 Desember 2026  
Branch: `codex/portfolio-rewrite`  
HEAD saat serah: `2c4b323`  
Status: diserahkan untuk audit mandor; belum commit, push, atau deploy.

## Ringkasan

Wave 10 menambahkan identitas Home yang dapat diubah lewat CMS, pilihan logo teks/gambar, dua slot gambar editorial, SVG peta dan badge identitas, navigasi responsif, tema terang/gelap, CTA email terbit, serta indeks Jurnal kosong ID/EN. Draft profil tetap privat; snapshot publikasi mengendalikan data dan akses media. Konten uji seluruhnya sintetis.

Kontrak Wave 10 di worktree juga memuat koreksi brief 5 Desember tentang badge identitas (identitas publik, nama negara, kode bendera), larangan menampilkan lokasi kota pada hero, serta koreksi urutan badge/peta di wireframe. Koreksi tersebut dipertahankan dan diimplementasikan; tidak ada fakta proyek baru yang ditambahkan.

## Perubahan utama

- **Database dan profil:** migrasi `0012_plain_green_goblin.sql` mengubah media kind menjadi `varchar(24)` agar jenis `logo_image`/`home_image` kompatibel dengan migrasi transaksional Drizzle, menambahkan referensi logo dan gambar Home pada draft/publikasi, serta FK yang mencegah penghapusan media yang masih dipakai. JSON profil lama dibaca dengan default `Software Engineer`, `Indonesia`, dan `ID`; pengujian kompatibilitas mengonfirmasi nilai lama tetap terbaca. Field identitas baru disimpan dalam JSON profil, sehingga tidak perlu kolom baru.
- **CMS dan media:** editor profil menyediakan title ID/EN, identitas/pekerjaan ID/EN, nama negara ID/EN, pilihan kode bendera, mode logo teks/gambar, logo terang/gelap, dua gambar Home, dan alt ID/EN. Publish menyalin referensi media secara atomik; unpublish mempertahankan draft, menutup akses publik ke media, dan tidak membuka signup. Bila logo utama tidak tersedia, publikasi memakai fallback teks dan tidak menerbitkan referensi logo gelap tanpa logo utama.
- **Publik:** header bersama berisi Home/Projects/About/Jurnal, switch bahasa, theme toggle, CTA `Let’s Talk` berbasis email snapshot terbit, dan burger pada tablet/ponsel. Hero memakai judul CMS, badge bendera/identitas, SVG statis, dan dua gambar CMS; lokasi kota tidak lagi tampil sebagai eyebrow hero. Tema mengikuti preferensi sistem sebelum pilihan pengguna disimpan. Halaman Jurnal ID/EN hanya menampilkan empty state, `noindex`, dan tidak masuk sitemap.
- **Regresi dan tooling tes:** selector pengujian media restart kini mengirim Origin sesuai server terisolasi; pemeriksaan profil mengidentifikasi tombol Publish dengan nama aksesibel; pengujian navigasi menunggu hydration Start, memakai selector burger stabil, membuka menu pada viewport kecil, dan menjaga target sentuh minimal 44 px. Runner memilih blok port bebas agar tidak mengganggu server pengguna pada port 3000. `.tanstack/` diabaikan setelah berkas cache generator diperiksa dan dibersihkan.
- **Berkas penunjang:** `messages/id.json` dan `messages/en.json` berisi label; `src/modules/theme/` mengatur tema; `public/indonesia-map.svg` berasal dari lampiran yang ditentukan handoff dan dipakai sebagai SVG statis dekoratif.

Brief konten/desain, wireframe, dan `wave-10-handoff.md` juga berubah di worktree agar mencatat koreksi Andri 5 Desember. Perubahan dokumentasi tersebut dipertahankan sebagai konteks mandor dan perlu masuk audit diff.

## Bukti pengujian

| Pemeriksaan                 | Hasil aktual                                                                                                                                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`             | Lulus: semua file cocok dengan Prettier.                                                                                                                                                                                                                                              |
| `bun run typecheck`         | Lulus; Paraglide berhasil dikompilasi lalu `tsc --noEmit` selesai.                                                                                                                                                                                                                    |
| `bun run lint`              | Lulus setelah menghapus cabang kondisi preview yang tidak terjangkau pada form profil.                                                                                                                                                                                                |
| `bun run build`             | Lulus; Vite membangun bundle client dan server.                                                                                                                                                                                                                                       |
| `bun run db:migrate:test`   | Lulus pada `DATABASE_URL_TEST` / database lokal `andri_test`; migrasi dapat diulang.                                                                                                                                                                                                  |
| `bun run db:verify:restore` | Lulus setelah server scratch diberi `--bypass-lock`: migrasi database scratch dari kosong, restore DB dan upload sintetis, verifikasi HTML serta byte media sebelum/sesudah restart, lalu cleanup. Percobaan pertama berhenti karena lock Vite; tidak menyentuh database development. |
| Tes Wave 10                 | Lulus: 3/3 (default JSON lama; draft/publish/unpublish dan privasi media; nav/Jurnal/tema/media publik dalam dua bahasa).                                                                                                                                                             |
| Tes regresi terarah         | Lulus pada pengulangan terarah untuk media restart, upload CV, editor profil, empty state/nav publik, dan urutan proyek.                                                                                                                                                              |
| `git diff --check`          | Lulus, tidak ada whitespace error. `.env.local` tetap mode `0600`.                                                                                                                                                                                                                    |

**Status suite penuh:** `bun run test:api` dijalankan ulang pada seluruh suite: **30/30 tes lulus** (1.3m), termasuk seluruh tes Wave 10 dan regresi (auth, health, media restart, profil, proyek, SEO).

Pemeriksaan target menu pada halaman publik juga mengungkap race hydration pada navigasi langsung. Tes lama kini menunggu handshake hydration TanStack Start sebelum menguji aksi klik. Interaksi burger sendiri berfungsi di Playwright MCP pada halaman `/id`.

## Inspeksi browser dan screenshot

Playwright MCP memeriksa server sementara pada `127.0.0.1:3270` yang dibatasi ke `andri_test`, bukan server pengguna pada port 3000. Beranda ID diperiksa pada 1440 × 1000 dan 390 × 844; snapshot menunjukkan badge di atas peta, peta di atas judul pada ponsel, tautan email, dan menu burger. Menu terbuka memperlihatkan link berukuran 44 px dan label bilingual. Tidak ada console error baru pada inspeksi tersebut.

Tes Playwright otomatis memeriksa 1440, 390, dan 320 px; ID/EN; terang/gelap; alt media; persistensi tema; menu buka/tutup, Escape, dan focus return; logo gelap serta fallback teks; admin profil; dan overflow horizontal. Screenshot diabaikan Git:

- `.tools/state/wave-10/home-id-desktop-light.png`
- `.tools/state/wave-10/home-id-390-light.png`
- `.tools/state/wave-10/home-id-320-light.png`
- `.tools/state/wave-10/home-id-390-dark.png`
- `.tools/state/wave-10/profile-admin-dark.png`
- `.tools/state/wave-10/mcp-home-id-desktop.png`
- `.tools/state/wave-10/mcp-home-id-390-light.png`

Screenshot memakai profil sintetis database test, bukan konten personal Andri.

## Keputusan dan hal terbuka

- Tidak ada kolom DB untuk field badge karena profil disimpan sebagai JSONB; default skema menjaga konten lama dapat dibaca.
- Pilihan kode bendera yang disediakan saat ini: ID, AU, BR, CA, DE, FR, GB, IN, JP, KR, MY, NL, SG, US. Schema menolak kode di luar pilihan tersebut; perluasan daftar kode dapat menjadi tindak lanjut bila audit meminta dukungan ISO lengkap.
- Migrasi `0012` memakai varchar untuk `media_assets.kind` karena PostgreSQL menolak enum baru dipakai dalam transaksi migrasi yang sama. Nilai tetap dibatasi tipe aplikasi dan validasi server.
- Jurnal baru indeks kosong tanpa model artikel, editor, halaman detail, atau publikasi.

## Diff dan Git

- Branch: `codex/portfolio-rewrite`; HEAD `2c4b323`; tidak ada staged changes.
- Diff terakhir sebelum handoff: 48 file tracked berubah; berkas implementasi/migrasi/tes baru belum staged; `git diff --check` lulus.
- Tidak ada credential yang ditambahkan ke repo atau laporan. Database/uploader scratch dibersihkan oleh verifier.
- Jangan commit, push, deploy, atau mulai Wave 11 sebelum audit mandor.

## Revisi audit Wave 10 (5 Desember 2026)

Keempat blocker pada [wave-10-audit.md](./wave-10-audit.md) telah diperbaiki dan diverifikasi:

1. **Fallback teks logo tema gelap (`src/styles.css`):** aturan sisa `.editorial-wordmark span` dihapus sehingga `.editorial-logo-dark-fallback` mewarisi penuh gaya `.editorial-wordmark` (`1.05rem`, `font-weight: 800`, warna tinta utama). Diuji di `tests/api/wave-10.spec.ts` (`fontSize >= 16`, `fontWeight >= 700`).
2. **Duplikasi DOM `id` & kontras error `MediaPicker` (`src/modules/media/components/media-picker.tsx`, `src/modules/profile/components/profile-home-fields.tsx`):** `MediaPicker` kini menerima `id` unik (atau `useId()`), `ProfileHomeFields` memberi `id` eksplisit per slot (`profile-logo-light-media`, `profile-logo-dark-media`, `profile-home-image-one-media`, `profile-home-image-two-media`), dan `text-red-800` diganti menjadi `text-editorial-error-strong`. Diuji di `tests/api/wave-10.spec.ts` bahwa tidak ada `id` duplikat di `/admin/profile` dan tiap `<label for="...">` terhubung ke kontrolnya.
3. **Error server `homeImageTwoMediaId` (`MediaPicker`, `ProfileHomeFields`):** `MediaPicker` menerima `errors?: readonly string[]` dengan `aria-invalid` dan `aria-describedby`; `ProfileHomeFields` meneruskan `getServerFieldErrors(serverErrors, ...)` untuk keempat slot media. Diuji di `tests/api/wave-10.spec.ts` bahwa publish dengan gambar Home duplikat menampilkan `"Pilih gambar kedua yang berbeda."`.
4. **Pemecahan kata judul hero (`src/styles.css`):** `.editorial-hero h1` diubah dari `overflow-wrap: anywhere` menjadi `overflow-wrap: break-word` dan diverifikasi di `tests/api/wave-10.spec.ts` tanpa horizontal overflow pada 1440 px, 390 px, dan 320 px.
5. **Non-blocker lokal:** `ThemeToggle` (`src/modules/theme/theme-toggle.tsx`) kini menerima prop opsional `locale`, dan `head` di `src/routes/journal.index.tsx` meneruskan `{ locale: loaderData?.locale }` ke `m.journal_nav(...)`.

### Hasil gate pascarevisi

| Pemeriksaan                 | Hasil aktual                                                                 |
| --------------------------- | ---------------------------------------------------------------------------- |
| `bun run check`             | Lulus — semua file sesuai Prettier.                                          |
| `bun run typecheck`         | Lulus — Paraglide terkompilasi dan `tsc --noEmit` keluar 0.                  |
| `bun run lint`              | Lulus — ESLint tanpa error/warning.                                          |
| `bun run build`             | Lulus — Vite membangun client dan server (`✓ built in 369ms`).               |
| `bun run db:migrate:test`   | Lulus — migrasi diterapkan pada `andri_test`.                                |
| `bun run test:api`          | Lulus — **30/30 tes** (1.2m), screenshot `.tools/state/wave-10/` diperbarui. |
| `bun run db:verify:restore` | Lulus — restore DB & media sintetis terverifikasi sebelum/sesudah restart.   |
| `git diff --check`          | Lulus — tidak ada whitespace error.                                          |

## Revisi akhir audit ulang Wave 10 (5 Desember 2026)

1. **Tipografi `.editorial-hero h1` (`src/styles.css`, `tests/api/wave-10.spec.ts`):** `max-width` disesuaikan ke `15ch` dan `font-size` ke `clamp(3.2rem, 9.5vw, 7.5rem)` dengan `overflow-wrap: break-word` agar kata `"EDITORIAL"` tampil utuh dalam satu baris pada 1440 px dan 390 px tanpa horizontal overflow hingga 320 px. Diverifikasi melalui `Range.getClientRects().length === 1` di `tests/api/wave-10.spec.ts` serta screenshot `.tools/state/wave-10/home-id-desktop-light.png`.
2. **Prop `locale` pada `ThemeToggle` (`src/modules/profile/components/public-navigation.tsx`):** meneruskan `locale={locale}` ke `<ThemeToggle locale={locale} />`.
3. **Prettier (`bun run check`):** seluruh berkas termasuk `docs/agents/wave-10-tukang-handoff.md` diformat dengan Prettier dan lulus `bun run check`.

# Wave 4 — alur vertikal proyek editorial

Status: handoff untuk tukang setelah Wave 3 (`5dfa75c`) dan perapian format (`ff13967`) lulus. Dibuat 2 Desember 2026. Mandor membuat keputusan, brief, audit, dan commit setelah lulus; tukang mengerjakan kode. Jangan commit atau push.

## Keputusan produk untuk wave ini

Bangun **satu alur utuh proyek** sebelum memperluas CMS: pemilik login → membuat proyek → menyimpan draft → melihat preview privat → publish → pengunjung melihat detail terbit. Gunakan data uji sintetis untuk tes. Jangan mengarang fakta atau mempublikasikan studi kasus healthcare Andri sebelum kontennya diverifikasi dan izin publikasi jelas.

Pasangan bahasa adalah **Indonesia dan Inggris**. Untuk wave ini, URL publik eksplisit memakai `/id/projects/:slug` dan `/en/projects/:slug`; `id` adalah bahasa awal. Tiap bahasa memiliki judul, ringkasan, isi, dan slug sendiri. Publish hanya dapat dilakukan ketika **kedua bahasa lengkap**. Tidak ada fallback yang mencampur bahasa pada halaman publik. Teks UI disiapkan dengan Paraglide JS sesuai keputusan stack; bila integrasinya memerlukan perubahan routing yang lebih luas, tukang harus membuktikan alur dua bahasa dengan tes sebelum menyatakan selesai. Keputusan locale ini adalah arahan mandor agar implementasi dapat diuji; Andri dapat mengubahnya sebelum pengerjaan.

Konten kerja dan konten terbit dipisahkan. Menyimpan draft proyek yang sudah terbit **tidak mengubah halaman publik** sampai publish berikutnya. Unpublish menarik proyek dari daftar/detail publik dan sitemap kelak. Untuk wave ini, slug publik yang telah terbit tidak boleh diedit; dukungan perubahan slug beserta redirect lama dikerjakan pada wave lanjutan. Ini menjaga tautan yang sudah dibagikan tanpa membuat migrasi redirect terburu-buru.

Detail proyek memakai field terstruktur minimal (judul, ringkasan, slug per bahasa, urutan/featured bila diperlukan untuk daftar) dan narasi melalui Tiptap core + StarterKit. Simpan dokumen editor dalam bentuk JSON yang divalidasi di server; render melalui komponen yang aman, tanpa menyisipkan HTML mentah dari admin. Batasi skema editor pada node/mark yang dipakai. Admin memakai TanStack Form dan Zod untuk form proyek, dengan validasi server tetap wajib. Gunakan komponen shadcn/ui hanya jika membantu form yang benar-benar dipakai.

## Scope implementasi

1. Tambahkan model Drizzle dan migrasi untuk proyek, terjemahan draft, dan snapshot terbit. Tentukan ID stabil, constraint unik slug per bahasa pada versi terbit, timestamps, serta aturan transaksi saat publish. Dokumentasikan keputusan schema dan cara migrasi; jangan memakai `db push`.
2. Buat modul `src/modules/projects/` untuk validasi, operasi server, dan komponen terkait. Routes hanya menghubungkan URL, otorisasi, loader/server function, dan tampilan. Setiap baca draft, preview, create/edit, publish/unpublish harus memeriksa sesi **dan ID pemilik** pada server. Tolak request langsung tanpa hak.
3. Sediakan halaman admin minimal untuk daftar proyek, create/edit draft, preview privat, publish dan unpublish. Perubahan draft harus bertahan setelah reload. Error validasi menyebut field yang bermasalah tanpa membocorkan detail DB; kegagalan simpan/publish tidak menampilkan sukses palsu.
4. Sediakan daftar proyek publik sederhana dan detail per bahasa untuk konten terbit saja. Draft/unpublished tidak boleh muncul pada HTML, respons publik, cache publik, atau endpoint langsung. Halaman detail yang tidak ada memberi 404. Admin dan preview tetap noindex serta tidak masuk navigasi publik.
5. Terapkan status loading, error, focus, label form, dan navigasi keyboard dasar. Gaya visual publik cukup mengikuti arah editorial di [brief desain](./portfolio-design-brief.md); slicing dan motion lengkap menunggu wave selanjutnya. Tidak perlu upload media, CV, profil lengkap, SEO sitemap, atau deployment VPS di wave ini.

## Pembuktian wajib

- Migrasi pada database test kosong dan migrasi ulang berhasil; test tidak memakai `andri_dev`. Seed dan cleanup sintetis tidak memengaruhi konten development.
- Playwright E2E/API pada server dan database test membuktikan: owner membuat dua terjemahan, draft bertahan setelah reload, preview hanya untuk owner, publish menampilkan dua URL publik, perubahan draft tidak mengubah versi terbit, publish ulang memperbarui publik, unpublish menutup akses publik.
- Buktikan anonim dan akun nonpemilik ditolak pada halaman admin **serta operasi server langsung**, termasuk preview. Publish ditolak jika salah satu bahasa atau isi wajib tidak lengkap. Payload editor tidak valid ditolak. Slug ganda ditolak dan slug terbit tidak dapat diganti diam-diam.
- Verifikasi bahwa konten draft tidak bocor lewat respons publik. Tidak ada secret atau data privat di bundle client, respons error, log tes, maupun screenshot.
- Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test:api`, serta tes E2E baru. Gunakan Playwright MCP untuk inspeksi interaktif jika tersedia; tes tersimpan tetap sumber regresi.

## Aturan kerja dan handoff

Ikuti [standar kode](./coding-standards.md): functional programming, named arrow functions, tipe konkret tanpa `any` manual, validasi nilai eksternal, dan try/catch pada batas operasi fallible. Hindari abstraksi repository generik, store global, atau dependency baru tanpa kebutuhan nyata. Jangan mengubah `.gitignore` lama yang belum di-commit tanpa alasan langsung pada wave ini. Jangan menghapus source/tooling yang tidak terkait.

Serahkan daftar file, keputusan schema, diff/status, hasil tes, dan keterbatasan yang tersisa. Mandor mengaudit; jika ada temuan, tukang merevisi sebelum commit. Wave 4 selesai hanya ketika alur vertikal dan batas privasi/publikasi terbukti.

## Prompt siap kirim

```text
Kerjakan Wave 4 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/portfolio-master-plan.md, docs/agents/portfolio-architecture.md, docs/agents/portfolio-design-brief.md, docs/agents/coding-standards.md, dan docs/agents/wave-4-handoff.md. Ikuti scope, keputusan, dan pembuktian wajib pada handoff Wave 4. Implementasikan alur proyek draft → preview privat → publish → detail publik dalam bahasa Indonesia dan Inggris, dengan isolasi snapshot terbit serta otorisasi pemilik di setiap operasi server. Gunakan data uji sintetis, jangan mengarang konten asli Andri. Jalankan seluruh pemeriksaan yang diminta, lalu laporkan file, diff/status, hasil tes, dan keterbatasan. Jangan commit atau push; mandor akan audit dan commit jika lulus.
```

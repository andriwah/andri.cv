# Audit gap brief sampai Wave 5

Tanggal: 2 Desember 2026. Basis: `codex/portfolio-rewrite` pada `0003f83`; pembanding brief dan handoff di `docs/agents/`. Audit ini membaca kode serta tes, tanpa menjalankan ulang suite. Status: **perlu revisi tukang; belum ada commit perapian**. Audit Wave 5 sebelumnya meluluskan alur utama; dokumen ini mencatat bagian yang luput.

## Spec — scope wave yang sudah dikerjakan

1. **P2 — navigasi publik tidak konsisten.** [Wave 5](./wave-5-handoff.md) meminta Home, Projects, About, Contact, dan switch bahasa. `src/modules/profile/components/public-profile.tsx:16-35` memuatnya, tetapi `src/modules/projects/components/project-list.tsx:10-30` dan `src/routes/projects.$slug.tsx:55-73` hanya memuat wordmark dan switch. Header/layout publik juga terbelah (`editorial-shell`/`site-shell`). Satukan navigasi; Contact harus menuju target valid atau disembunyikan.
2. **P2 — copy footer proyek terbalik.** `src/routes/projects.$slug.tsx:85` memilih label berdasarkan `otherLocale`, sehingga halaman ID menampilkan `All projects` dan halaman EN `Semua proyek`. Ini melanggar [aturan Wave 4](./wave-4-handoff.md) untuk tidak mencampur bahasa.
3. **P2 — preview profil memiliki ID duplikat dan locale UI keliru.** `src/routes/admin.profile_.preview.tsx:39-43` merender `PublicAbout` ID dan EN bersamaan. `src/modules/profile/components/public-profile.tsx:254-304` memberi keduanya ID `main-content`, `contact-title`, dan `contact`; skip link/anchor ambigu. Label `m.*` mengikuti locale global, sehingga satu panel memakai label UI yang salah. Pisahkan preview per locale atau isolasi DOM/ID dan locale dengan benar.
4. **P2 — switch bahasa About membuka beranda.** `src/modules/profile/components/public-profile.tsx:22-34` selalu mengarah ke `/id` atau `/en`, juga ketika pengguna berada di About. Pertahankan halaman padanan sesuai [navigasi Wave 5](./wave-5-handoff.md).
5. **P3 — pendidikan parsial dapat tampil dengan separator kosong.** `src/modules/profile/schemas.ts:92-104` tidak mensyaratkan periode ID/EN untuk entri yang diisi, sedangkan `src/modules/profile/components/public-profile.tsx:214,289` selalu mencetak separator. Lengkapi validasi atau render kondisional.

## Standards — aturan proyek

1. **P2 — teks UI belum konsisten memakai Paraglide.** [Brief konten](./portfolio-content-brief.md) menetapkan UI copy melalui Paraglide. `src/modules/profile/components/profile-admin-form.tsx:35-119`, `src/modules/profile/components/profile-details-fields.tsx:16-104`, `src/modules/auth/components/login-form.tsx:20-81`, `src/modules/projects/components/project-admin-editor.tsx:260`, serta label proyek publik masih mengandung copy literal ID/EN. Pindahkan UI copy ke messages; konten pribadi tetap di database.
2. **P2 — Tailwind dan shadcn/ui belum sesuai peran yang disepakati.** `src/styles.css` berisi 922 baris dengan hampir seluruh slicing publik dalam CSS custom; belum ada `components.json` atau `src/components/ui`, dan admin memakai kontrol HTML mentah. Keputusan perbaikan ada di [tindak lanjut styling](./wave-5-style-followup.md).
3. **P3 — editor proyek menggabungkan banyak tanggung jawab.** `src/modules/projects/components/project-admin-editor.tsx:77-450` memuat fetch, parsing, save/publish, dan form panjang. [Standar kode](./coding-standards.md) menyarankan split menurut tanggung jawab; kerjakan saat perapian admin.

Tidak ditemukan `any` manual atau deklarasi fungsi aplikasi yang melanggar pola named arrow function. `try/catch` tampak di batas operasi penting. Kode route hasil generator dikecualikan dari larangan `any` manual.

## Dijadwalkan untuk wave berikutnya

- Media/CV dengan filesystem privat, SEO lengkap (canonical, hreflang, Open Graph, sitemap/robots), redirect slug, deployment VPS, dan motion eksplisit ditunda oleh [Wave 5](./wave-5-handoff.md); ini belum selesai tetapi bukan kegagalan Wave 5.
- UI hapus/urutkan proyek dan pengaturan SEO dasar admin masih pekerjaan MVP yang belum diberi wave implementasi lengkap. Kolom `sortOrder`/`featured` tidak berarti UI pengelolaannya sudah ada.
- Konten proyek nyata, foto, screenshot, izin studi kasus healthcare, dan domain produksi menunggu bahan/keputusan Andri. Jangan mempublikasikan konten sintetis untuk mengisi kekosongan.
- Tes Playwright belum mengunci perilaku navigasi semua halaman, switch locale About, copy footer, serta preview tanpa ID duplikat. Tambahkan regresi untuk temuan yang diperbaiki.

## Prompt siap kirim ke tukang

```text
Kerjakan perapian setelah Wave 5 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/brief-gap-audit-2026-12-02.md, docs/agents/wave-5-style-followup.md, docs/agents/portfolio-design-brief.md, docs/agents/portfolio-content-brief.md, dan docs/agents/coding-standards.md. Jangan commit atau push; mandor akan audit dan commit setelah lulus.

Perbaiki semua temuan pada bagian Spec dan Standards audit: satukan header/navigasi publik pada beranda, About, daftar, dan detail proyek; benarkan target Contact; benarkan copy footer detail proyek ID/EN; buat preview profil ID/EN dengan locale UI tepat, ID HTML unik, dan anchor/skip link valid; pertahankan halaman padanan saat switch locale About; perbaiki pendidikan parsial; pindahkan copy UI literal ke Paraglide; rapikan pembagian Tailwind/CSS custom dan terapkan komponen dasar shadcn/ui pada admin; pecah editor proyek menurut tanggung jawab nyata. Pertahankan model data, auth, data pribadi, serta perilaku yang sudah lulus.

Jangan mulai media/CV, SEO lengkap, redirect slug, motion, atau deployment. Jalankan check, typecheck, lint, build, Playwright API/E2E relevan, dan git diff --check. Tambahkan tes regresi untuk navigasi, switch locale, preview, dan copy. Review visual publik/admin desktop-mobile. Serahkan diff/status, hasil tes, screenshot, serta alasan aturan CSS custom yang tersisa dan daftar komponen shadcn yang dipakai. Mandor akan audit sebelum commit.
```

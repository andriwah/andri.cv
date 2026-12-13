# Audit ulang perapian brief setelah Wave 5

Dimulai 2 Desember 2026; audit final 3 Desember 2026. Basis: perubahan working tree terhadap `0003f83`, [audit gap brief](./brief-gap-audit-2026-12-02.md), dan [tindak lanjut styling](./wave-5-style-followup.md). Status akhir: **LULUS; siap commit**. Mandor tidak mengubah kode aplikasi. Temuan dan prompt di bawah adalah riwayat audit sebelum revisi final.

## Audit final — lulus

- `PublicAbout` sekarang memberi `lang={locale}` pada wrapper preview yang mencakup skip link, header, main, dan footer. Tes Playwright memeriksa wrapper tersebut pada ID/EN, mempertahankan bahasa dokumen admin, serta memeriksa ID HTML unik dan navigasi preview. Preview proyek menandai artikel sesuai locale.
- Keterkaitan error Tiptap, token palet editorial, dan copy preview melalui Paraglide tetap lulus. Navigasi publik, switch bahasa, penggunaan Tailwind dan shadcn/ui, serta alur auth/publikasi tidak menunjukkan regresi pada pemeriksaan yang dijalankan.
- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, dan `bun run test:api` lulus; 15/15 tes Playwright lulus. Screenshot mobile publik/admin telah diperiksa pada audit sebelumnya; perubahan final tidak mengubah styling.

Keputusan: **perapian kesesuaian brief lulus**. Commit hanya berkas perubahan perapian dan dokumen audit terkait setelah staged diff diperiksa.

## Audit ulang kedua — satu temuan tersisa

- **P2 — header dan skip link preview profil EN belum memiliki bahasa semantik yang sesuai.** Tukang sudah menambahkan `lang={locale}` pada `<main>` di `src/modules/profile/components/public-profile.tsx:297-300`. Namun skip link dan `PublicNavigation` pada komponen yang sama berada **di luar** `<main>`; keduanya memuat teks EN saat tombol EN dipilih, tetapi mewarisi `<html lang={getLocale()}>` dari `src/routes/__root.tsx:16` (route preview tanpa locale). Pasang `lang` pada wrapper preview yang mencakup skip link, header, isi, dan footer, atau pilih struktur setara yang memberi semua teks preview bahasa semantik tepat. Tes Playwright perlu memeriksa region yang mencakup header dan skip link, bukan hanya `.editorial-about-page`. Preview proyek sudah menandai konten `<article lang={previewLocale}>`; tidak ada temuan baru pada area itu.
- **Standards lulus:** error Tiptap sekarang terhubung ke elemen contenteditable melalui `aria-invalid`/`aria-describedby` dan teruji untuk error client/server. Palet editorial sudah memakai token bersama di CSS/Tailwind. Judul preview memakai Paraglide. `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, dan `bun run test:api` lulus (15/15).

Keputusan audit ulang kedua: **belum lulus; jangan commit** sampai satu temuan P2 di atas diperbaiki. Bagian di bawah merupakan riwayat audit sebelumnya.

### Prompt revisi terakhir untuk tukang

```text
Pada branch codex/portfolio-rewrite, baca docs/agents/brief-gap-recheck-audit.md. Perbaiki hanya bahasa semantik preview profil: ketika locale EN dipilih, seluruh area preview yang berbahasa Inggris—termasuk skip link, PublicNavigation/header, main, dan footer—harus berada dalam region lang="en"; saat ID dipilih lang="id". Jangan mengubah lang global halaman admin jika bisa berdampak pada kontrol di luar preview. Tambahkan assertion Playwright untuk wrapper/region yang mencakup header dan skip link, serta pastikan preview privat, noindex, dan pergantian locale tetap bekerja. Jalankan check, typecheck, lint, build, tes Playwright relevan, dan git diff --check. Serahkan diff/status dan hasil tes. Jangan commit/push; mandor audit ulang dan commit setelah lulus.
```

## Yang sudah lulus

- Navigasi publik kini memakai `PublicNavigation` bersama pada beranda, About, daftar, dan detail proyek; tautan Contact ditampilkan sesuai data publik. Switch About mempertahankan halaman padanan; footer detail proyek memakai pesan sesuai locale.
- Preview profil menampilkan satu locale pada satu waktu sehingga ID HTML tidak berulang. Label UI konten preview memakai locale eksplisit. Pendidikan parsial tidak lagi mencetak separator kosong.
- Tailwind sekarang menangani banyak layout publik; `src/styles.css` turun dari 922 ke 667 baris. shadcn/ui diinisialisasi dengan Button, Input, Textarea, Label dan dipakai di admin/login. Editor proyek dipisah menjadi request, tipe, field, dan controller.
- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, dan `bun run test:api` lulus; 15/15 tes Playwright lulus. Screenshot publik mobile dan admin mobile diperiksa; tidak tampak overflow besar. Audit ini belum menjalankan penilaian otomatis aksesibilitas.

## Spec — temuan tersisa

1. **P2 — bahasa semantik preview EN belum berubah.** `src/routes/admin.profile_.preview.tsx:13-71` mengganti `locale` dalam state pada URL `/admin/profile/preview`, sedangkan `src/routes/__root.tsx:16` menetapkan `<html lang={getLocale()}>` dari route. `PublicAbout` di `src/modules/profile/components/public-profile.tsx:257-270` belum memberi `lang` pada wrapper preview. Akibatnya, saat panel EN tampil, pembaca layar masih dapat mengucapkannya menurut bahasa dokumen ID. `src/routes/admin.projects.$projectId_.preview.$locale.tsx:56-82` mempunyai risiko serupa untuk preview proyek EN. Beri atribut `lang` pada region konten preview atau route locale yang benar; uji ID/EN.

## Standards — temuan tersisa

1. **P2 — error isi proyek tidak terhubung ke editor.** `src/modules/projects/components/project-admin-editor.tsx:233-253` merender `ProjectFieldErrors` untuk body, tetapi contenteditable Tiptap pada `src/modules/projects/components/rich-editor.tsx:37-42` belum menerima `aria-invalid` dan `aria-describedby` yang menunjuk pesan tersebut. Hubungkan status validasi ke elemen editor dan uji.
2. **P3 — token warna editorial masih tersebar.** [Tindak lanjut styling](./wave-5-style-followup.md) meminta satu sistem token. Warna yang sama seperti `#aaa69e`, `#171714`, dan `#8d3d27` berulang di `src/modules/profile/components/public-navigation.tsx:29-75`, komponen publik/admin lain, serta `src/styles.css:13-190`. Token shadcn default belum mewakili palet editorial ini. Definisikan token editorial yang jelas dan pakai secara konsisten pada CSS serta utility Tailwind; hindari mengganti semua kelas secara mekanis.
3. **P3 — sisa copy metadata preview literal.** Judul tab pada `src/routes/admin.profile_.preview.tsx:74` masih `Private profile preview`; bagian status/error juga masih memiliki string literal internal. Rapikan UI copy yang terlihat pengguna mengikuti keputusan Paraglide, tanpa menerjemahkan konten database.

Keputusan: **belum lulus**. Tiga area di atas perlu revisi terarah, lalu pemeriksaan ulang. Tidak ada commit pada audit ini.

## Prompt revisi siap kirim ke tukang

```text
Revisi hasil audit perapian brief pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/brief-gap-recheck-audit.md, docs/agents/brief-gap-audit-2026-12-02.md, dan docs/agents/wave-5-style-followup.md. Jangan commit atau push; mandor akan audit ulang.

1. Pastikan region preview profil ID/EN menyatakan bahasa konten yang aktif secara semantik (`lang`), bukan hanya mengganti copy React. Tangani juga preview proyek EN yang serupa. Uji atribut bahasa dan konten kedua locale di Playwright; pertahankan noindex dan akses owner.
2. Hubungkan error validasi field body ke elemen contenteditable Tiptap memakai `aria-invalid` dan `aria-describedby` saat error ada, termasuk error dari server. Pertahankan label, fokus keyboard, serta perilaku save/publish; tambah tes aksesibilitas yang relevan.
3. Definisikan dan gunakan token palet editorial untuk warna yang berulang di CSS dan class Tailwind. Jangan mengubah tampilan yang sudah disetujui; kirim screenshot pembanding publik/admin desktop-mobile. Hapus nilai warna literal yang berulang bila token sudah tersedia.
4. Pindahkan sisa copy UI/metadata preview yang terlihat pengguna ke Paraglide sesuai locale. Konten profil/proyek tetap dari database.

Jalankan check, typecheck, lint, build, Playwright relevan, dan git diff --check. Serahkan diff/status, hasil tes, dan screenshot. Jangan mulai fitur wave berikutnya. Mandor akan commit hanya setelah audit lulus.
```

# Cara kerja di proyek ini

Panduan ini menjawab **apa yang dilakukan setiap hari dan urutannya**. Ia melengkapi [setup lokal](local-a-to-z.md), [peta kode](../../CONTEXT-MAP.md), [development FE/BE](development.md), dan [testing](testing.md). Jalankan semua perintah dari root repo. Saat mengikuti pola mandor–tukang, keputusan/scope datang dari handoff wave; tukang mengerjakan source dan tes; mandor mengaudit lalu commit setelah lulus. Anda tetap dapat bekerja manual sendiri dengan langkah teknis yang sama.

## Pilih jalur pekerjaan lebih dahulu

| Tujuan                                                                | Ubah di mana                                                                       | Butuh migrasi?                                                           | Verifikasi utama                                                                  |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Memperbarui profil, pekerjaan, pendidikan, kontak, atau current stack | CMS `/admin/profile`                                                               | Tidak                                                                    | Save → preview ID/EN → publish → cek `/id` dan `/en`.                             |
| Menambah/mengubah artikel proyek, cover, SEO proyek, urutan           | CMS `/admin/projects`                                                              | Tidak                                                                    | Save draft → preview → publish; untuk urutan gunakan aksi terapkan urutan publik. |
| Mengganti teks tombol, label, pesan error UI                          | `messages/id.json` dan `messages/en.json`                                          | Tidak                                                                    | `bun run typecheck` lalu cek kedua bahasa.                                        |
| Mengubah layout/komponen halaman                                      | `src/routes/`, `src/modules/*/components/`, `src/components/ui/`, `src/styles.css` | Tidak, kecuali bentuk data berubah                                       | Browser desktop/mobile, aksesibilitas, Playwright relevan.                        |
| Mengubah aturan/response API                                          | `src/routes/api/`, `src/modules/*/server/`, `schemas.ts`                           | Tergantung bentuk tabel                                                  | Tes API untuk sukses, input salah, tanpa sesi/non-owner, dan gagal DB.            |
| Menambah kolom/tabel database                                         | `src/database/schema.ts` dan migrasi `drizzle/`                                    | Ya                                                                       | Review SQL, migrate dev+test, tes data lama dan baru.                             |
| Mengubah struktur isi profil yang tersimpan sebagai JSON              | `src/modules/profile/schemas.ts`, server, form/tampilan, tes                       | Mungkin tidak untuk kolom DB; **tetap perlu** strategi membaca JSON lama | Cek data lama, draft, preview, publish, kedua locale.                             |
| Mengubah login, owner, upload, publikasi, atau SEO                    | Modul terkait, route, config, tes                                                  | Tergantung perubahan                                                     | Periksa batas akses dan data publik secara langsung.                              |

**Konten CMS dan teks UI berbeda.** `messages/*.json` hanya untuk label antarmuka. Narasi profil dan proyek ada di PostgreSQL. Mengedit source pesan tidak mengubah konten yang sudah dipublikasikan; menyimpan draft CMS tidak mengubah snapshot terbit.

## Sesi kerja manual: dari mulai sampai selesai

1. **Periksa posisi.** Jalankan `git status --short --branch` dan `git log -1 --oneline`. Ketahui perubahan yang sudah ada sebelum mengedit. Baca handoff/audit wave aktif bila bekerja bersama tukang/mandor. Jangan menimpa perubahan orang lain.
2. **Nyalakan lingkungan.** Pastikan env eksternal siap, `bun run db:up`, lalu jalankan `bun --env-file=../portfolio-wave2.env --bun run dev --host 127.0.0.1`. Migrasi dev/test dijalankan saat setup pertama atau setelah schema berubah, bukan setiap refresh halaman.
3. **Tetapkan hasil yang dapat dilihat.** Catat route/halaman/endpoint yang berubah, perilaku sukses, kondisi kosong/gagal, bahasa ID/EN, akses owner, dan dampak SEO/media. Untuk konten pribadi, verifikasi fakta serta izin publikasi.
4. **Ikuti jalur kode.** Mulai dari route, lanjut ke komponen atau server modul, schema Zod, database/integrasi bila relevan. Letakkan operasi data di server dan state UI lokal di komponen. Gunakan tipe konkret, named arrow function, dan `try/catch` pada batas operasi yang benar.
5. **Kerjakan satu alur utuh.** Misalnya field baru harus muncul di editor, tervalidasi di server, tersimpan, tampil di preview dan publikasi, ada di kedua locale bila relevan, serta tertutup dari pembaca publik sebelum publish.
6. **Uji bertahap.** Jalankan tes terdekat selama mengerjakan; sebelum serah terima jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, dan `bun run test:api` jika perubahan menyentuh perilaku app/API. Tes Playwright memakai server sendiri: hentikan dev server pribadi dulu agar port 3000–3003 bebas. Gunakan tes tambahan migrasi/restore sesuai risiko.
7. **Review hasil nyata.** Buka halaman ID/EN, desktop/mobile, status error dan fokus. Untuk API, cek status/body dan efek datanya. Test hijau tanpa assertion untuk invariant yang diminta belum cukup.
8. **Review diff.** Jalankan `git diff --check`, `git status --short`, `git diff --stat`, dan baca `git diff` untuk file yang diubah. Pastikan env, file upload, screenshot test, `dist/`, dan perubahan generated yang tidak disengaja tidak ikut.
9. **Serahkan/commit sesuai mode kerja.** Jika bekerja sebagai tukang dalam wave, tulis `docs/agents/<task>-tukang-handoff.md` menurut template, sertakan bukti dan berhenti untuk audit mandor. Mandor menulis audit, meminta revisi jika perlu, lalu membuat commit lokal setelah lulus. Jika Anda bekerja manual tanpa wave, commit hanya perubahan yang sudah Anda review dan anggap selesai; push/deploy adalah langkah terpisah.

Saat inventaris ini dibuat, `.github/workflows/` belum memiliki workflow CI. Karena itu gate di langkah 6 harus dijalankan lokal; jangan menganggap push atau commit akan otomatis menjalankan tes.

Tiga batas operasional saat ini: nama/path `../portfolio-wave2.env` tertanam pada beberapa script; `test:api` menjalankan suite penuh karena wrapper belum meneruskan filter tes; dan database baru tidak memiliki seed konten portfolio pribadi. Jika nanti ingin mengubah ketiganya, jadikan pekerjaan tukang terpisah dengan tes dan audit, bukan mengasumsikan panduan ini sudah menyediakan otomasi tersebut.

## Jejak satu request: publik dan admin

### Pembaca membuka detail proyek

1. Browser meminta `/id/projects/:slug` atau `/en/projects/:slug`. `vite.config.ts`/Paraglide mengelola URL locale; route internal `src/routes/projects.$slug.tsx` memuat data lewat server function.
2. Operasi `modules/projects/server/projects.server.ts` membaca **publikasi**, bukan draft. Bila slug lama, route dapat redirect ke slug aktif yang tersimpan dalam riwayat.
3. Route membuat title, description, canonical/hreflang/Open Graph melalui `modules/seo/seo.ts`; `project-content.tsx` merender body Tiptap JSON tervalidasi.
4. Cover diambil melalui `/api/media/:mediaId` hanya jika media itu diizinkan oleh referensi publikasi. Bila data tidak ada/tidak tersedia, route menangani fallback aman.

### Pemilik menyimpan lalu menerbitkan proyek

1. Browser login lewat `/api/auth/*`; Better Auth mengeluarkan sesi. `/admin` dan setiap `/api/admin/*` mengecek sesi **dan** `OWNER_USER_ID` di server.
2. `ProjectAdminEditor` memakai TanStack Form + Zod untuk input. Save mengirim `PUT /api/admin/projects/:id`; endpoint memvalidasi ulang dan memanggil `saveProjectDraft`.
3. Preview admin membaca draft melalui endpoint privat. Publik tetap membaca snapshot yang terakhir terbit.
4. `POST /api/admin/projects/:id/publish` memeriksa kedua terjemahan, body, cover/alt bila ada, slug, dan konflik; transaksi menyalin data ke publikasi. Perubahan slug terbit mempertahankan riwayat redirect.
5. `POST .../unpublish` menyembunyikan proyek dari pembacaan publik. Draft tetap dapat diedit; urutan draft proyek dan urutan yang diterapkan ke publik juga merupakan dua aksi berbeda.

## Aturan perubahan data

- **Schema SQL:** ubah `src/database/schema.ts`, jalankan `bun run db:generate`, baca SQL di `drizzle/`, jalankan `bun run db:migrate` dan `bun run db:migrate:test`, lalu uji data lama serta kosong. Jangan memakai `drizzle push` untuk alur repo ini.
- **Data terbit:** perubahan draft tidak boleh langsung terlihat publik. Setiap field baru perlu keputusan eksplisit: apakah ada di draft, snapshot publikasi, UI preview, API publik, SEO, dan tes.
- **Upload:** file berada di `UPLOAD_DIR_DEV`, metadata di PostgreSQL. Backup/restore keduanya bersama. Jangan letakkan file runtime di `public/`, `src/`, atau `dist/`.
- **Auth:** jangan mengandalkan redirect `/admin` saja. Setiap endpoint privat memeriksa owner; login non-owner tidak memperoleh akses. Kegagalan database/auth harus tidak membuka data draft.
- **Konten:** hanya profil/proyek/hasil yang benar dan aman dipublikasikan. Studi kasus enterprise healthcare perlu batas informasi dan izin sebelum ditulis sebagai fakta publik.

## Peta endpoint untuk mencari implementasi

| Endpoint                                               | Metode               | Akses/tujuan                                                |
| ------------------------------------------------------ | -------------------- | ----------------------------------------------------------- |
| `/api/health`                                          | GET                  | Publik, status database generik.                            |
| `/api/auth/*`                                          | GET/POST             | Handler Better Auth; login/sesi.                            |
| `/api/projects/:locale`, `/api/projects/:locale/:slug` | GET                  | JSON proyek terbit per bahasa.                              |
| `/api/media/:mediaId`                                  | GET                  | Media yang boleh tersedia publik.                           |
| `/api/admin/private-check`                             | GET                  | Pemeriksaan akses owner.                                    |
| `/api/admin/profile`                                   | GET/PUT              | Baca/simpan draft profil.                                   |
| `/api/admin/profile/preview`, `/publish`               | GET / POST           | Preview privat / terbitkan profil.                          |
| `/api/admin/projects`                                  | GET/POST             | Daftar draft / buat proyek.                                 |
| `/api/admin/projects/:id`                              | GET/PUT/DELETE       | Baca/simpan/hapus proyek; aturan hapus ada di modul server. |
| `/api/admin/projects/:id/preview/:locale`              | GET                  | Preview privat per bahasa.                                  |
| `/api/admin/projects/:id/publish`, `/unpublish`        | POST                 | Terbitkan / tarik proyek.                                   |
| `/api/admin/projects/order`                            | PUT/POST             | Simpan urutan draft / terapkan urutan publik.               |
| `/api/admin/media`, `/api/admin/media/:id`             | GET/POST; GET/DELETE | Daftar/upload; baca/hapus media owner.                      |

Semua `/api/admin/*` memerlukan owner pada server. Kontrak field dan status rinci ada pada file route, `schemas.ts`, serta tes terkait; saat mengubah API, perbarui ketiganya. URL publik HTML berada di [CONTEXT-MAP](../../CONTEXT-MAP.md).

## Jika pekerjaan macet

- App tidak start: mulai dari [tabel masalah setup](local-a-to-z.md#10-jika-gagal), lalu baca error server tanpa membagikan env.
- Tes gagal: baca [panduan testing](testing.md#saat-tes-gagal), pastikan target adalah `andri_test` dan port suite bebas.
- Database/migrasi perlu dipulihkan: gunakan [runbook backup/restore](../runbooks/local-portfolio-backup-restore.md); jangan menghapus volume untuk mempercepat perbaikan.
- Hasil visual/UX belum jelas: kembali ke [brief desain](../agents/portfolio-design-brief.md) dan keputusan wave terbaru. Motion menunggu brief terpisah dari Andri.

# Serah terima revisi Bruno: audit kontrak API

- **Tanggal:** 5 Desember 2026
- **Branch:** `codex/portfolio-rewrite`
- **Mandat sumber:** [handoff Bruno lengkap](bruno-complete-api-handoff.md) · [audit aktif](bruno-complete-api-reaudit.md)
- **Baseline audit:** `af0de12`
- **HEAD saat dikerjakan:** `af0de12` (tidak ada commit pada revisi ini)
- **Status:** siap untuk audit mandor; tidak ada commit/push.

## Cakupan dan perubahan

Revisi kali ini menutup kontradiksi panduan tentang sesi auth pada `Local`. Urutannya sekarang konsisten: Andri boleh sengaja mengirim sign-in owner lewat prompt rahasia, GET `get-session` dan `private-check`, membaca GET admin, lalu sign-out. Sign-in/logout mengubah state sesi autentikasi; mutasi konten proyek/profil/media tetap dilarang sebagai smoke pada `andri_dev`. Semua 26 method/path/body request tetap ada; dokumentasi efek sign-out dan instruksi folder proyek diperjelas. Tidak ada route/API atau database yang diubah.

Panduan [`docs/guides/bruno-local.md`](../guides/bruno-local.md), collection docs, dan folder Auth/Admin kini menyebut batas ini dengan istilah yang sama. Mutasi konten berulang tetap hanya diuji melalui Playwright dengan database/upload test. Tidak ada HTML Docs yang dibuat/dipublikasikan; koleksi tidak memerlukan Bruno MCP.

### Perubahan

| File/kelompok                                      | Perubahan dan alasan                                                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `docs/guides/bruno-local.md`                       | Izinkan alur sesi owner Local yang sadar; larang hanya mutasi konten sebagai smoke; jelaskan batas bukti Bruno/Playwright. |
| `api/bruno/collection.bru`, `Auth/folder.bru`      | Nyatakan prompt sign-in dan sign-out Local mengubah sesi saja, tidak mengubah konten; tetap larang Collection Runner.      |
| `api/bruno/Admin/folder.bru`                       | Batasi larangan manual pada write konten dan jelaskan GET/akses private-check.                                             |
| `api/bruno/Auth/Sign-out.bru`                      | Jelaskan bahwa setelah sign-out, private-check pada cookie jar Bruno yang sama harus memberi 401.                          |
| `api/bruno/Admin/Projects/folder.bru`              | Persempit larangan menjadi mutasi konten proyek dari Local, agar tidak terbaca sebagai larangan sesi auth.                 |
| `.agents/skills/coder-tukang/LESSONS.md`           | Catat pembedaan sesi auth lokal dengan mutasi konten, serta kewajiban menyebut bukti tool secara tepat.                    |
| `docs/agents/bruno-complete-api-tukang-handoff.md` | Catat penutupan temuan, coverage per alat, hasil gate dan status aktual.                                                   |

## Temuan audit dan perbaikan

| Temuan                                                    | Perbaikan                                                                                                                                                                                                                          |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1: publish profil mendokumentasikan `{published:true}`   | Kini `{success:true}`, persis dengan `src/routes/api/admin/profile/publish.ts`.                                                                                                                                                    |
| P1: response/error dan source path tidak konsisten        | Semua 26 docs diperiksa. Rujukan `Source route` menunjuk file `.ts` tepat; kontrak dibetulkan terhadap handler/module/schema. Contoh JSON diparse oleh pemeriksa dan field schema dipakai pada respons dinamis/Binary/Better Auth. |
| P2: list media menyebut 503                               | Kini dokumentasi menyebut `500` dan `{error:"Daftar media tidak dapat dimuat."}`, sesuai catch `safeOperationError` di `src/routes/api/admin/media.ts`.                                                                            |
| Panduan menahan terminal database tetap terbuka           | Diterangkan bahwa `db:up`/migrasi selesai; hanya terminal dev server tetap berjalan.                                                                                                                                               |
| Panduan menawarkan server test manual yang tidak tersedia | Langkah itu dihapus. Mutasi manual Bruno ditandai belum didukung; gunakan `bun run test:api` yang mengisolasi `andri_test` dan upload test.                                                                                        |
| P1: larangan Local bertentangan dengan login/logout       | Bagian E kini secara eksplisit mengizinkan urutan sesi owner melalui prompt rahasia, GET sesi/izin/admin read-only, lalu logout. Larangan tetap berlaku untuk semua perubahan konten portfolio pada `andri_dev`.                   |

Better Auth terpasang `1.7.29` (diverifikasi dari package dan `bun.lock`). Bentuk sukses sign-in/session dan error envelope diambil dari versi tersebut; tidak ada token/cookie aktual atau nilai credential yang ditulis di koleksi/dokumen.

## Matriks request dan bukti

Koleksi memuat **26 request individual**; tidak ada file request yang dihapus atau ditambah dalam revisi ini. UI Bruno v4.3.0 sebelumnya membuka 26 request tanpa error parsing. Nama tes pada matriks menunjuk coverage Playwright dari run terdahulu, bukan hasil run revisi ini; suite tidak diulang karena perubahan hanya dokumentasi.

|   # | Folder / request                                                 | Method dan path                                        | Bukti kontrak / status                                                                                                                                              |
| --: | ---------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Public / API health                                              | `GET /api/health`                                      | Smoke dev `200 connected`; `health.spec.ts` lulus.                                                                                                                  |
|   2 | Public / Published projects list                                 | `GET /api/projects/{locale}`                           | Smoke dev `id` dan `en` `200`, masing-masing kosong; lifecycle publik di `projects.spec.ts` lulus.                                                                  |
|   3 | Public / Published project detail                                | `GET /api/projects/{locale}/{slug}`                    | Lifecycle bilingual, draft privat, serta slug/SEO di `projects.spec.ts` dan `seo.spec.ts` lulus. Detail live dev tidak dikirim karena tidak ada fixture terbit.     |
|   4 | Public / Published media                                         | `GET /api/media/{mediaId}`                             | Snapshot cover dan CV terbit, akses publik, serta berkas binary diuji di `media.spec.ts`; tidak ada fixture media dev sehingga request live tidak dikirim.          |
|   5 | Auth / Owner sign in (email)                                     | `POST /api/auth/sign-in/email`                         | Playwright `auth.spec.ts` menguji UI owner sign-in dan API non-owner/credential invalid pada test. Tidak dikirim dari Bruno.                                        |
|   6 | Auth / Current session                                           | `GET /api/auth/get-session`                            | File dibuka/diparse di Bruno tetapi request tidak dikirim. Tidak ada tes Playwright yang memanggil endpoint ini; field schema diverifikasi dari Better Auth 1.7.29. |
|   7 | Auth / Sign out current session                                  | `POST /api/auth/sign-out`                              | Playwright menguji UI sign-out lalu private-check `401`. Bruno tidak mengirim sign-out dalam pemeriksaan ini.                                                       |
|   8 | Admin / Check owner access                                       | `GET /api/admin/private-check`                         | Smoke dev anonim `401`; Playwright auth test membuktikan owner `200`, anonymous `401`, dan non-owner `403`. Bruno belum menguji sesi owner aktual.                  |
|   9 | Admin / Media / List owner media                                 | `GET /api/admin/media`                                 | Rangkaian akses/media owner di `media.spec.ts` lulus.                                                                                                               |
|  10 | Admin / Media / Upload owner media                               | `POST /api/admin/media`                                | Validasi image/PDF dan upload test di `media.spec.ts` lulus; upload berada di direktori test.                                                                       |
|  11 | Admin / Media / Read owner media                                 | `GET /api/admin/media/{mediaId}`                       | Baca private draft dan binary di `media.spec.ts` lulus.                                                                                                             |
|  12 | Admin / Media / Delete owner media                               | `DELETE /api/admin/media/{mediaId}`                    | Lifecycle dan perlindungan referensi media di `media.spec.ts` lulus.                                                                                                |
|  13 | Admin / Profile / Read profile draft                             | `GET /api/admin/profile`                               | Akses privat dan pembacaan draft di `profile.spec.ts` lulus.                                                                                                        |
|  14 | Admin / Profile / Replace profile draft                          | `PUT /api/admin/profile`                               | Simpan draft bilingual/validasi skema di `profile.spec.ts` lulus; mutasi hanya pada DB test.                                                                        |
|  15 | Admin / Profile / Preview profile draft                          | `GET /api/admin/profile/preview`                       | Preview privat dan pemisahan draft/snapshot di `profile.spec.ts` lulus.                                                                                             |
|  16 | Admin / Profile / Publish profile draft                          | `POST /api/admin/profile/publish`                      | Publikasi snapshot bilingual di `profile.spec.ts` lulus; mutasi hanya pada DB test.                                                                                 |
|  17 | Admin / Projects / List owner project drafts                     | `GET /api/admin/projects`                              | Draft/order serta akses owner diuji di `projects.spec.ts` dan `project-order-delete.spec.ts`.                                                                       |
|  18 | Admin / Projects / Create empty project draft                    | `POST /api/admin/projects`                             | Pembuatan dan cleanup proyek test di lifecycle project Playwright lulus.                                                                                            |
|  19 | Admin / Projects / Read project draft                            | `GET /api/admin/projects/{projectId}`                  | Pembacaan draft dan pemisahan dari snapshot di `projects.spec.ts` lulus.                                                                                            |
|  20 | Admin / Projects / Save bilingual project draft                  | `PUT /api/admin/projects/{projectId}`                  | Simpan draft, validasi, dan fixture bilingual di `projects.spec.ts` / `project-order-delete.spec.ts` lulus.                                                         |
|  21 | Admin / Projects / Delete project draft or tombstone publication | `DELETE /api/admin/projects/{projectId}`               | Penghapusan draft, rollback, tombstone, dan preservasi slug di `project-order-delete.spec.ts` lulus.                                                                |
|  22 | Admin / Projects / Save complete draft project order             | `PUT /api/admin/projects/order`                        | Kelengkapan daftar dan urutan draft di `project-order-delete.spec.ts` lulus.                                                                                        |
|  23 | Admin / Projects / Apply draft order to published projects       | `POST /api/admin/projects/order`                       | Penerapan urutan publik setelah draft di `project-order-delete.spec.ts` lulus.                                                                                      |
|  24 | Admin / Projects / Publish project draft                         | `POST /api/admin/projects/{projectId}/publish`         | Validasi dan snapshot publik di `projects.spec.ts` lulus.                                                                                                           |
|  25 | Admin / Projects / Unpublish project                             | `POST /api/admin/projects/{projectId}/unpublish`       | Siklus draft/publikasi dan hilangnya konten dari endpoint publik di `projects.spec.ts` lulus.                                                                       |
|  26 | Admin / Projects / Preview project draft by locale               | `GET /api/admin/projects/{projectId}/preview/{locale}` | Preview privat ID/EN dan penolakan anonymous/non-owner di `projects.spec.ts` lulus.                                                                                 |

### Pemeriksaan UI Bruno

- Pada verifikasi GUI terdahulu, Bruno Flatpak `v4.3.0` membuka koleksi dari direktori repo. Seluruh 26 nama request tampil di tree; semua 26 dibuka tanpa error parsing. Revisi kali ini hanya mengubah collection/folder docs, bukan definisi request.
- Overview koleksi menampilkan 26 request dan menu **Generate Docs**. Menu terbukti tersedia, tetapi generator tidak dijalankan agar tidak menambah artefak HTML yang belum diminta.
- Prompt variable sign-in pernah dibuka di Bruno; menekan Cancel menghasilkan nol HTTP request. Itu hanya membuktikan prompt dibatalkan dengan aman, bukan login.
- Dalam revisi audit ini, tidak ada request auth atau admin yang dikirim dari Bruno. Login aktual memerlukan Andri memasukkan credential owner melalui prompt; tidak ada credential yang dimasukkan atau disimpan oleh tukang.
- Tidak ada Bruno Collection Runner yang dijalankan.

### Batas bukti per alat

| Alur            | Bruno yang benar-benar diuji                                                                   | Playwright yang membuktikan                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Login owner     | Prompt sign-in tampil dan Cancel tidak mengirim HTTP; login owner belum dicoba di Bruno.       | Run `auth.spec.ts` terdahulu memakai akun sintetis test: UI sign-in owner berhasil dan akses private-check langsung mendapat `200`. |
| `get-session`   | Request dibuka/diparse saja; tidak dikirim.                                                    | Tidak ada pemanggilan endpoint `get-session` di tes Playwright saat ini.                                                            |
| `private-check` | GET anonim pada smoke dev sebelumnya menghasilkan `401`; sesi owner tidak diuji melalui Bruno. | `auth.spec.ts` terdahulu membuktikan anonymous `401`, owner `200`, dan sesi non-owner `403` melalui endpoint langsung.              |
| GET admin       | Tidak ada GET admin dengan sesi owner yang dikirim dari Bruno.                                 | Tes project/profile/media pada run terdahulu menjalankan operasi baca admin dalam alur terisolasi pada database/upload test.        |
| Logout          | Sign-out tidak dikirim dari Bruno.                                                             | `auth.spec.ts` terdahulu menguji logout UI lalu akses private-check berubah menjadi `401`.                                          |

Hasil Playwright di atas dilaporkan oleh run terdahulu dan tidak diulang pada revisi dokumentasi ini. Alur Bruno Local untuk Andri adalah prosedur yang kini didokumentasikan, bukan klaim bahwa tukang telah memasukkan password atau menjalankan smoke owner.

## Smoke dan pengamanan database

- Smoke baca revisi pada server dev: `GET /api/health` → `200 {status: ok, database: connected}`; `GET /api/projects/id` → `200`, 0 row; `GET /api/projects/en` → `200`, 0 row; `GET /api/admin/private-check` tanpa sesi → `401 {error: unauthorized}`.
- Tidak ada request yang dikirim ke development dalam revisi ini. Pada smoke baca terdahulu juga tidak ada POST/PUT/DELETE, login owner, upload, logout, publish, reorder, atau delete.
- Run awal sebelum revisi dokumentasi ini mencatat `bun run db:migrate:test` lulus dan `bun run test:api` lulus dengan 27 tes pada `andri_test`/upload test. Kedua perintah tidak diulang dalam revisi ini.
- Tidak ada mutasi yang dijalankan pada `andri_test` selama revisi; tidak ada fixture baru atau cleanup database yang diperlukan.

## Pemeriksaan

| Perintah/pemeriksaan                              | Hasil aktual                                                                                                                                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                                   | LULUS · exit 0 · `All matched files use Prettier code style!`                                                                                                                                                                |
| `git diff --check`                                | LULUS · exit 0 · tidak ada whitespace error pada diff tracked; file untracked dipindai terpisah.                                                                                                                             |
| Pemeriksa koleksi/kontrak Python satu-kali        | LULUS PADA REVISI KONTRAK SEBELUMNYA · 26 method/path unik, handler cocok, semua blok docs berisi sukses/error/header/efek/source/tes dan contoh JSON valid. File kontrak request tidak diubah pada revisi ini.              |
| Pemindaian credential/data pribadi dan whitespace | LULUS · 37 file `.bru`/panduan/handoff/lesson dipindai; nol pola sensitif, semua newline dan whitespace bersih. `.env.local` tidak dipindai/dicetak; `stat` memberi mode `600` dan `git check-ignore` mengonfirmasi ignored. |
| Bruno v4.3.0 UI                                   | BUKTI RUN TERDAHULU · 26 request dibuka, 0 parse error, menu Generate Docs tersedia. Pada run itu prompt sign-in dibatalkan dan 0 HTTP terkirim; tidak membuktikan login owner.                                              |
| Smoke GET development                             | BUKTI RUN TERDAHULU · health 200; project list ID/EN 200 kosong; private-check anonim 401. Dalam revisi ini tidak ada request dikirim.                                                                                       |
| `bun run test:api`, `bun run db:migrate:test`     | TIDAK DIJALANKAN ulang pada revisi ini · perubahan hanya docs/collection; hasil 27 Playwright pass dan migrasi test lulus berasal dari run implementasi sebelumnya.                                                          |
| Inventaris request dan cek rahasia                | LULUS · 26 file request individual tetap ada; prompt credential hanya placeholder Bruno; tidak ada nilai password/token/cookie yang disimpan.                                                                                |

Tidak ada source API/aplikasi berubah.

## Keputusan teknis

- Mutasi manual konten Bruno terhadap test belum didukung karena repo tidak menyediakan environment Bruno dan standalone server yang menjamin database serta upload root test. Gunakan `bun run test:api` untuk mutasi yang perlu diulang. Untuk Local, Andri dapat mengirim login/logout secara sadar untuk memeriksa sesi, tetapi ini membuat/mencabut sesi di `andri_dev`.
- Respons dinamis dicatat sebagai field schema; contoh JSON memakai nilai sintetis valid. Token/session cookie Better Auth tidak dicontohkan sebagai literal.
- Bukti UI Bruno tidak disamakan dengan tes endpoint: prompt Cancel/parse pernah diuji di Bruno; alur sign-in owner/private-check/logout dan operasi admin tercatat pada Playwright test sebelumnya. `get-session` belum diuji melalui HTTP oleh kedua alat dalam bukti yang tersedia.
- Playwright, typecheck, lint, build, dan migrasi tidak diulang karena revisi ini hanya menyentuh dokumentasi/koleksi. Smoke read-only dan gate dokumentasi tetap dijalankan.

## Screenshot

- Desktop: tidak diminta.
- Mobile: tidak diminta.

## Status akhir

Branch tetap `codex/portfolio-rewrite` di HEAD `af0de12`; tidak ada commit atau push. `git status --short --branch` aktual:

- `M .agents/skills/coder-tukang/LESSONS.md`
- `D api/bruno/Health.bru` (dipindah ke `api/bruno/Public/Health.bru`)
- `M api/bruno/collection.bru`, `M api/bruno/environments/Local.bru`, `M docs/guides/bruno-local.md`
- `?? api/bruno/Admin/`, `?? api/bruno/Auth/`, `?? api/bruno/Public/`
- `?? docs/agents/bruno-complete-api-audit.md` dan `?? docs/agents/bruno-complete-api-reaudit.md` adalah audit mandor yang dipertahankan; `?? docs/agents/bruno-complete-api-tukang-handoff.md` adalah serah terima ini.
- `??` direktori API dan kedua audit tersebut sudah ada sebagai perubahan belum di-commit dari pekerjaan sebelumnya; tidak dihapus atau di-stage dalam revisi ini.

`.env.local` tetap mode `0600`, di-ignore Git, dan tidak muncul di status.

## Referensi resmi yang dipakai

- Bruno: [create/open collection](https://docs.usebruno.com/get-started/bruno-basics/create-a-collection), [environment variables](https://docs.usebruno.com/variables/environment-variables), [prompt variables](https://docs.usebruno.com/variables/prompt-variables), [multipart body](https://docs.usebruno.com/send-requests/REST/body-data), [tests](https://docs.usebruno.com/testing/tests/introduction), [HTML Docs](https://docs.usebruno.com/html-docs/overview).
- Better Auth: [email/password](https://better-auth.com/docs/authentication/email-password), [API](https://better-auth.com/docs/concepts/api).

## Batas yang tersisa untuk audit mandor

- Bruno dipakai untuk load/parse koleksi, inspeksi docs, menu HTML Docs, dan perilaku prompt Cancel. Login owner, get-session, private-check ber-cookie, admin GET, serta logout belum dikirim oleh tukang dari Bruno. Andri dapat menjalankan urutan itu secara sadar melalui prompt pada Local sesuai panduan.
- Bruno tidak digunakan untuk mutasi konten di `andri_dev`; create/save/publish/order/unpublish/delete/upload diuji lewat Playwright dengan fixture terisolasi pada run terdahulu.
- Detail/media publik tidak dijalankan live pada dev karena tidak ada fixture terbit; skenario otomatis dengan fixture test membuktikan kontennya.
- `GET /api/auth/get-session` belum memiliki assertion Playwright yang terlihat di tes saat ini; kontrak response didokumentasikan dari Better Auth versi terkunci. Ini tidak menghalangi alur login/private-check manual yang diminta, tetapi tetap menjadi batas bukti otomatis.

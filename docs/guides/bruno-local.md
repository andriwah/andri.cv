# Panduan Bruno lokal A–Z

Koleksi request manual disimpan di [`api/bruno/`](../../api/bruno/). Panduan ini mengikuti Bruno desktop Flatpak `v4.3.0` yang terpasang pada mesin kerja. UI/docs Bruno dapat berubah pada versi lain.

## Istilah yang diperlukan sebelum klik Send

- **HTTP** adalah format request/response antara program. **Analogi:** seperti bertanya kepada petugas dan menerima jawaban; di sini Bruno bertanya kepada server lokal.
- **Method** menyatakan jenis tindakan: GET biasanya membaca, POST membuat, PUT mengubah, DELETE menghapus. Selalu periksa handler karena arti akhirnya mengikuti route.
- **Status** adalah angka hasil seperti `200` (berhasil), `401` (belum login), `403` (login tetapi tidak berizin), atau `503` (server/database tidak tersedia).
- **Environment** adalah kumpulan variabel seperti `baseUrl`; `{{baseUrl}}` di request diganti dengan nilai dari **Local**. Bukan file env aplikasi dan tidak memasok password aplikasi.
- **Cookie sesi** adalah penanda login yang disimpan Bruno setelah sign-in. Jangan menyalin nilainya atau memasukkannya ke file koleksi.

Contoh read-only yang aman: buka **Public / API health**, pilih **Local**, lalu klik **Send** setelah server hidup. Request-nya `GET {{baseUrl}}/api/health`, tanpa body/login; route hanya menjalankan `SELECT 1`. Database sehat memberi `200` dan `{"status":"ok","database":"connected"}`. Jika service tidak tersedia, hasilnya `503` dan `{"status":"error","database":"unavailable"}`. Kontrak ini juga ditulis di [`Health.bru`](../../api/bruno/Public/Health.bru) dan dites di [`health.spec.ts`](../../tests/api/health.spec.ts). Tidak ada perubahan data.

**Urutan membaca:** bagian B–C untuk mulai memakai Bruno, D untuk login dan membaca API admin, F untuk menambahkan endpoint baru ke koleksi, G untuk menghasilkan HTML dokumentasi. Jika Anda baru membuat route API di kode, langsung baca bagian F.

## A. Cara kerja dan batas

Bruno mengirim HTTP ke aplikasi yang berjalan di `127.0.0.1:3000`; Bruno tidak tersambung langsung ke PostgreSQL dan tidak membaca route source secara otomatis. Folder `api/bruno/` berisi file teks `.bru`/`bruno.json` yang dapat ditinjau di Git. Request manual melengkapi tes otomatis Playwright; Bruno bukan test runner pengganti.

Koleksi mencakup endpoint publik, tiga alur Better Auth yang dipakai aplikasi, dan endpoint admin. Tidak ada Bruno MCP yang disiapkan atau diperlukan untuk menulis/meninjau file koleksi.

## B. Siapkan aplikasi lokal

Pastikan `.env.local` ada di root repo, diabaikan Git, dan berizin `0600`. Jangan cetak isinya ke terminal, chat, request, atau dokumentasi. Ikuti [setup lokal](local-a-to-z.md) bila file belum tersedia.

Periksa dan jalankan Bruno:

```bash
flatpak info com.usebruno.Bruno
flatpak run --user com.usebruno.Bruno
```

Jalankan PostgreSQL lokal:

```bash
bun run db:up
bun run db:migrate
```

Kedua command database selesai lalu kembali ke prompt; container PostgreSQL berjalan di Docker. Migrasi perlu dijalankan setelah perubahan schema atau database baru, bukan setiap kali membuka Bruno. Tidak perlu membiarkan terminal database terbuka.

Di satu terminal aplikasi, mulai server:

```bash
bun run dev --host 127.0.0.1
```

Hanya terminal dev server yang tetap berjalan selama request Bruno. Hentikan server dengan `Ctrl+C`. Tutup Bruno dari menu/jendela aplikasi bila selesai. Jalankan `bun run db:down` hanya ketika memang ingin menghentikan PostgreSQL lokal dan tidak ada pekerjaan lain yang memakainya.

Health lokal yang sehat membalas HTTP `200` dengan `{"status":"ok","database":"connected"}`. Gunakan Bruno atau `curl` tanpa menampilkan file env/kredensial untuk memeriksa koneksi.

## C. Buka koleksi dan kirim request baca

1. Jalankan Bruno: `flatpak run --user com.usebruno.Bruno`.
2. Dari **Open Collection**, pilih folder repo `api/bruno/`, lalu konfirmasi koleksi yang ditemukan.
3. Pilih environment **Local**. `baseUrl` mengarah ke `http://127.0.0.1:3000`; `locale` awalnya `id`. Nilai ini terlihat di `api/bruno/environments/Local.bru`.
4. Mulai dari **Public / API health**, lalu coba **Published projects list**. Ganti `locale` ke `en` di environment untuk bahasa Inggris.
5. Detail proyek memakai `slug`; media memakai `mediaId`. Nilai awalnya adalah placeholder sintetis yang sengaja tidak menunjuk data. Untuk GET publik atau admin yang read-only, gunakan ID/slug yang memang perlu dibaca. Jangan mengganti placeholder lalu mengirim request yang mengubah konten pada Local.
6. Setelah **Send**, periksa status, headers, body, serta tab tes. `200` dengan daftar kosong berarti request berhasil tanpa proyek terbit. `404` berarti locale/slug/ID tidak tersedia atau konten belum terbit. `503` pada route yang mengakses database berarti service sedang tidak tersedia; jangan menganggapnya sebagai daftar kosong.

Environment menentukan nilai variabel `{{nama}}`; path/query yang memakai variabel terlihat di request. Jangan mengisi placeholder dengan ID nyata lalu menyimpan perubahan environment ke Git.

## D. Login owner, sesi, dan izin

Signup publik dinonaktifkan. Jangan mencari atau menambahkan endpoint signup sebagai alur kerja.

1. Pastikan environment **Local** aktif dan `baseUrl` adalah `http://127.0.0.1:3000`. Hanya Andri yang boleh memakai akun owner untuk smoke manual ini; jangan memakai akun sintetis test di development.
2. Buka **Auth / Owner sign in (email)**. Bruno menampilkan prompt lokal untuk email dan password saat request dikirim. Kirim secara sadar hanya bila ingin membuat sesi owner lokal. Nilai prompt hanya berlaku untuk satu eksekusi; jangan menggantinya dengan teks password di body, `.bru`, environment, clipboard, atau laporan.
3. Response `200` membuat sesi Better Auth di development dan menetapkan cookie di Bruno. Ini mengubah **state sesi autentikasi saja**, bukan konten portfolio. Panel **Cookies** di Bruno menyimpan sesi untuk request berikutnya ke origin yang sama. Cookie browser web dan cookie Bruno berada di penyimpanan klien berbeda; jangan menyalin cookie dari browser DevTools.
4. Kirim **Auth / Current session** untuk membaca sesi. Pastikan identitasnya benar. Hasil `null` berarti Bruno tidak memiliki sesi aktif. Respons memuat data sesi sensitif; jangan salin, ekspor, screenshot, atau bagikan token/cookie.
5. Kirim **Admin / Check owner access**. `200` berarti server mengenali owner yang dikonfigurasi melalui `OWNER_USER_ID`; `401` berarti anonim/sesi tidak valid; `403` berarti login valid tetapi bukan owner. Login berhasil saja tidak cukup untuk admin.
6. Untuk menyelesaikan smoke admin, kirim setidaknya satu GET yang read-only, misalnya **List owner project drafts**, **Read profile draft**, atau **List owner media**. Jangan mengirim POST/PUT/DELETE yang mengubah portfolio.
7. Setelah selesai, kirim **Auth / Sign out current session**. Ini menghapus cookie Bruno dan mencoba mencabut sesi aktif di development; tidak mengubah portfolio dan tidak mencabut sesi browser lain. Untuk memastikan, **Current session** harus `null` dan **Check owner access** harus `401` setelah logout.

Jangan tulis password asli di koleksi atau panduan. Untuk tes login sintetis, gunakan akun dan database `andri_test`; jangan menganggap akun tersebut tersedia di development. Better Auth memakai `/sign-in/email`, `/get-session`, dan `/sign-out`; rujuk [Email & Password](https://better-auth.com/docs/authentication/email-password) dan [API Better Auth](https://better-auth.com/docs/concepts/api).

## E. Jalankan operasi admin dengan aman

Environment **Local** menunjuk development `andri_dev`. Smoke manual yang diizinkan di Local adalah urutan sesi owner pada bagian D: **Owner sign in** melalui prompt, GET **Current session**, GET **Check owner access**, GET admin yang read-only, lalu **Sign out current session**. Sign-in membuat dan sign-out mencabut sesi autentikasi; keduanya mengubah state sesi saja dan tidak menulis konten portfolio. Kirim sign-in/logout hanya secara sadar sebagai Andri, bukan lewat Collection Runner.

Jangan kirim contoh request yang mengubah konten proyek, profil, atau media ke development sebagai smoke: POST/PUT/DELETE draft, upload/delete media, publish/unpublish, atau perubahan urutan. Jangan jalankan Collection Runner pada seluruh koleksi. Request-request itu bisa menimpa draft, mengubah konten publik, atau menghapus data.

Mutasi konten manual melalui Bruno ke database test **belum didukung**: repo tidak menyediakan environment Bruno `Test` atau standalone test server dengan pasangan database dan upload root yang dijamin terisolasi. Jangan mengedit `Local` untuk mencoba mengarahkannya ke `andri_test`, dan jangan meluncurkan server kedua dengan environment yang ditebak. Verifikasi perubahan konten yang bisa diulang menggunakan `bun run test:api`; runner mewajibkan `DATABASE_URL_TEST`, mengarahkan server Playwright ke `andri_test`, memisahkan `UPLOAD_DIR_TEST`, dan memakai fixture test. Bila ingin menguji satu alur, jalankan tes Playwright yang relevan lalu periksa assertion dan cleanup-nya.

Urutan dependensi yang dibuktikan tes proyek adalah create → ambil ID dari respons → simpan draft ID/EN + link/toggle → preview privat → publish → periksa list/detail publik → unpublish atau delete. Order harus memuat seluruh project UUID tepat sekali. Alur profil adalah simpan draft → preview → publish; publish memvalidasi konten wajib ID/EN, media reference, tombol Contact yang aktif, dan CV bila tombol CV aktif; Tech Stack/Experience kosong memakai fallback publik. Alur media memakai multipart `kind` (`project_image`, `cv_pdf`, `logo_image`, `home_image`) dan `file`; image maksimal 5 MiB/24 juta piksel/6000 px tiap sisi, PDF maksimal 10 MiB dengan signature valid. Bruno menyediakan dokumentasi dan klien manual; jangan klik Send pada operasi perubahan konten di Local. Pengujian upload, CRUD, publish, order, unpublish, dan delete dilakukan lewat Playwright pada test dengan fixture sintetis/cleanup.

## F. Tambah atau ubah request dari source

**Jawaban singkat: tidak otomatis.** Membuat route di `src/routes/api/` membuat endpoint tersedia di aplikasi setelah server dev memuat perubahan, tetapi tidak membuat file request Bruno. Koleksi ini adalah file terpisah di `api/bruno/`; saat ini tidak ada generator atau sinkronisasi OpenAPI dari source code yang diatur pada proyek. Anda atau tukang harus menambahkan request Bruno dan memperbarui dokumentasinya setiap kali kontrak API berubah. Mandor bisa merencanakan dan mengaudit perubahan itu.

Contoh request yang sudah menjadi pola: `Public / API health` adalah GET dengan URL `{{baseUrl}}/api/health`, header `Accept: application/json`, tanpa auth/body, dan assertion status/body di tab **Tests**. Untuk endpoint baru, tiru struktur dan dokumentasi `Health.bru`, lalu ganti method/path, auth, body, status, dan side effect **sesuai handler yang dibaca**. Jangan menyalin assertion health ke endpoint lain tanpa memeriksa kontraknya.

Contoh alur saat Anda membuat endpoint baru:

1. Temukan file route baru di `src/routes/api/`, misalnya pola yang sudah ada pada [`src/routes/api/health.ts`](../../src/routes/api/health.ts). Baca method pada `server.handlers` (`GET`, `POST`, dan seterusnya). Nama file route TanStack menentukan path URL; `$projectId` berarti parameter path yang harus diganti nilai UUID saat request dikirim. Baca modul server, schema Zod, serta tes Playwright terkait untuk mengetahui input, output, error, autentikasi, dan efek samping. Jangan menyimpulkan kontrak hanya dari nama route.
2. Pastikan koleksi `api/bruno/` sudah dibuka. Di Bruno, pilih folder yang tepat (Public, Auth, atau Admin), buka menu `···` pada koleksi/folder, pilih **New Request**, lalu isi nama, tipe HTTP, method, dan URL. Untuk contoh health yang sudah ada, URL-nya `{{baseUrl}}/api/health`; untuk route baru, ganti path menurut handler sebenarnya. Simpan request ke folder koleksi, bukan sebagai request sementara di Workspace Home. Bruno akan menulis file `.bru` di folder repo tersebut.
3. Pilih environment **Local** agar `{{baseUrl}}` menjadi `http://127.0.0.1:3000`. Tambahkan variabel path/query dengan nama jelas bila perlu. Nilai contoh harus sintetis; jangan simpan ID nyata, password, cookie, atau token dalam file `.bru`/environment yang dilacak Git.
4. Lengkapi tab **Headers**, **Params**, **Body**, dan **Auth** sesuai route. GET tanpa body tidak perlu JSON. Untuk JSON, pakai contoh yang valid menurut schema; untuk upload, gunakan multipart dan pilih file sintetis. Endpoint admin memakai cookie owner yang didapat lewat alur login bagian D, bukan header Cookie yang ditulis di koleksi.
5. Di tab **Docs** request, tulis fungsi endpoint, method/path, prasyarat auth, variabel, contoh body, status dan bentuk respons sukses/error, header penting, efek samping, serta path file route/modul/schema/tes yang menjadi sumbernya. Dokumentasi umum yang berlaku untuk banyak endpoint dapat ditulis pada Docs koleksi atau `folder.bru`. Lihat [`Public/Health.bru`](../../api/bruno/Public/Health.bru) sebagai contoh request dan dokumentasi yang disimpan di Git.
6. Tambahkan assertion hanya untuk hasil yang stabil. Contoh health memeriksa HTTP 200 dan body `{"status":"ok","database":"connected"}`. Jangan membuat assertion `200` untuk detail proyek yang mungkin belum terbit. Jangan mengirim request mutasi konten ke Local hanya untuk mengecek apakah file Bruno berfungsi; ikuti batas pada bagian E.
7. Simpan, buka ulang request di Bruno, lalu periksa file baru dengan `git status` dan `git diff` (file baru yang belum tracked dibaca langsung sebelum staging). Cocokkan method/path/status/body/header/error dengan handler aktual. Jalankan `git diff --check`, `bun run check`, dan tes Playwright terkait. Kirim perubahan file `.bru` dan kode route dalam review yang sama agar dokumentasi tidak tertinggal.

Koleksi ini mencakup endpoint HTTP `/api` yang dipakai langsung serta tiga endpoint Better Auth yang digunakan aplikasi. `sitemap.xml`, `robots.txt`, halaman, dan TanStack server functions bukan operasi koleksi ini. Jika kelak proyek menghasilkan spesifikasi OpenAPI, Bruno dapat [mengimpor atau menyinkronkan request dari spesifikasi tersebut](https://docs.usebruno.com/get-started/import-export-data/import-collections); kemampuan itu **belum diatur di repo ini** dan tidak terjadi hanya dengan membuat file route baru.

## G. Buat dokumentasi HTML

Source documentation yang ditulis di collection/folder/request adalah Markdown yang disimpan bersama koleksi dan dapat ditinjau di Git. Di Bruno `v4.3.0`, menu koleksi menyediakan **Generate Docs** untuk membuat satu file HTML dari dokumentasi dan metadata request.

HTML hasil generator adalah artefak publikasi interaktif, bukan source authoring. Dokumentasi resmi menyebut file tunggal memuat playground yang dapat mengirim request dan memuat renderer dari CDN, sehingga penonton perlu akses jaringan. Environment yang disertakan dapat menampilkan host; generator juga menyertakan request, auth, params, scripts, dan tests.

Koleksi ini berisi endpoint Admin. **Jangan bagikan atau deploy HTML hasilnya secara langsung.** Jika perlu dokumentasi publik, buat salinan koleksi terpisah yang hanya berisi endpoint publik, environment aman, dan data sintetis; periksa file hasil sebelum dibagikan. Jangan commit HTML generated kecuali ada kebutuhan yang disetujui dan isinya sudah ditinjau.

Rujukan resmi: [Generate HTML Docs](https://docs.usebruno.com/html-docs/overview), [koleksi](https://docs.usebruno.com/get-started/bruno-basics/create-a-collection), [variables](https://docs.usebruno.com/variables/environment-variables), [prompt variables](https://docs.usebruno.com/variables/prompt-variables), [multipart body](https://docs.usebruno.com/send-requests/REST/body-data), [tests](https://docs.usebruno.com/testing/tests/introduction).

## H. Git, sinkronisasi, dan troubleshooting

File yang boleh ditinjau/di-commit untuk koleksi ini: `api/bruno/**`, `docs/guides/bruno-local.md`, dan dokumentasi handoff. Jangan commit `.env.local`, database/upload data, workspace atau cookie store Bruno, file history, password, token, hasil HTML sensitif, atau file pribadi. Sebelum stage, periksa `git status`, seluruh file baru, `git diff --check`, format, dan pola credential.

| Gejala                                          | Periksa                                                                                                                                                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bruno tidak dapat menghubungi server            | Pastikan dev server hidup di port `3000`, `baseUrl` benar, dan pilih `Local`. Jangan gunakan nama host container dari Bruno desktop.                                                                               |
| Health `503`                                    | Periksa status PostgreSQL dan migrasi; response sengaja tidak berisi detail koneksi.                                                                                                                               |
| Variable merah/tidak ter-resolve atau URL salah | Pilih environment, buka tab Environments, dan cek ejaan `baseUrl`, `locale`, `slug`, `projectId`, `mediaId`. Placeholder ID/slug default memang bukan record nyata.                                                |
| `401` pada admin                                | Sesi tidak ada/kedaluwarsa, atau cookie tersimpan untuk origin lain. Jika Andri memang sedang melakukan smoke Local, jalankan sign-in owner dari Bruno lagi dengan prompt; sesi baru akan dibuat pada development. |
| `403` pada admin                                | Sesi valid tetapi ID user bukan `OWNER_USER_ID`. Jangan mencoba mengganti role lewat request; hanya server menentukan owner.                                                                                       |
| `404` detail/media/preview                      | Cek locale, slug/UUID, dan status publikasi. Draft tidak tersedia melalui API publik.                                                                                                                              |
| `400` validasi                                  | Baca field error; cocokkan body dengan schema route. Proyek memerlukan dua terjemahan; multipart memerlukan kedua key.                                                                                             |
| `409` slug/urut/media                           | Slug mungkin sudah dipakai, daftar ID order sudah berubah/tidak lengkap, atau media masih direferensikan. Baca ulang daftar; jangan mengulang mutasi buta.                                                         |
| Multipart gagal / file tidak ditemukan          | Pilih file di UI, pastikan Bruno Flatpak dapat membaca folder, ukuran/format valid, `kind` benar, dan jangan set boundary/Content-Type manual. Hindari memberi Flatpak akses host luas.                            |
| Bruno menawarkan Bru → YAML                     | Ini migrasi format source yang dilacak Git. Jangan setujui otomatis. Backup/branch dulu, migrasikan salinan, periksa setiap file dan buka ulang seluruh request sebelum mengganti format repo.                     |
| HTML docs tidak bisa memuat playground          | Generator memerlukan CDN/network. Jangan mengaktifkan network sebagai syarat untuk request API biasa; HTML docs bukan test otomatis.                                                                               |

Collection Runner tidak boleh dijalankan pada seluruh koleksi karena terdapat operasi destruktif/publikasi. Untuk perubahan kontrak gunakan Playwright; koleksi Bruno adalah dokumentasi dan klien manual.

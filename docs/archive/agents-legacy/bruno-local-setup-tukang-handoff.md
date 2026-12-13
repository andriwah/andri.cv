# Handoff tukang — setup Bruno lokal

Tanggal: 2026-12-05 · Branch: `codex/portfolio-rewrite`

Mandat sumber: [bruno-local-setup-handoff.md](bruno-local-setup-handoff.md)

Status: implementasi dan smoke request selesai; siap diaudit mandor.

## Cakupan

- Pasang Bruno desktop, siapkan koleksi API portfolio native dengan environment `Local`, request `GET /api/health`, dan panduan yang ditautkan dari development/testing.
- Tidak mengubah fitur aplikasi, menambah dependency, menyimpan credential/sesi, atau mengganti Playwright sebagai tes otomatis.

## File berubah

| File                                                   | Perubahan dan alasan                                                                                                                                    |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api/bruno/bruno.json`                                 | Metadata koleksi native `Andri Portfolio API`.                                                                                                          |
| `api/bruno/collection.bru`                             | Dokumentasi koleksi dan batas autentikasi publik/privat; tidak ada auth tersimpan.                                                                      |
| `api/bruno/environments/Local.bru`                     | Environment `Local` dengan `baseUrl` loopback `http://127.0.0.1:3000`.                                                                                  |
| `api/bruno/Health.bru`                                 | GET health tanpa auth, assertion status/body, dan dokumentasi kontrak route aktual.                                                                     |
| `docs/guides/bruno-local.md`                           | Cara menjalankan app, membuka koleksi, memilih environment, mengirim health, dan memelihara request. Perintah app memakai instalasi Flatpak user-level. |
| `docs/guides/development.md`, `docs/guides/testing.md` | Tautan panduan Bruno serta penegasan Playwright tetap menjalankan tes otomatis.                                                                         |
| `docs/agents/bruno-local-setup-tukang-handoff.md`      | Bukti implementasi dan verifikasi untuk audit mandor.                                                                                                   |

## Bukti penerimaan

| Kriteria                                   | Hasil aktual                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bruno terpasang dan versinya terverifikasi | `flatpak info --user com.usebruno.Bruno` menunjukkan ID `com.usebruno.Bruno`, branch `stable`, versi `v4.3.0`, origin `flathub`, installation `user`.                                                                                                                                                                                                                                                  |
| GUI dapat dibuka                           | Bruno berjalan sebagai aplikasi desktop. Saya membuka workspace `My Workspace`, mendaftarkan folder repo `api/bruno/`, dan UI menampilkan koleksi, satu environment, serta request `API health`. Host tidak menyediakan kontrol file chooser native; folder dimasukkan ke workspace lokal melalui bridge renderer Bruno, bukan lewat dialog sistem. Sesudahnya request dijalankan dari panel UI Bruno. |
| Environment dan request benar              | Environment `Local` terpilih dan panel request menampilkan `GET {{baseUrl}}/api/health`.                                                                                                                                                                                                                                                                                                               |
| Request smoke berhasil dari Bruno          | Setelah menekan **Send** pada UI Bruno: `200 OK`, body `{"status":"ok","database":"connected"}`, waktu terukur `1.38s`. Koleksi menampilkan satu assertion dengan indikator `all-tests-passed`. Ini adalah request dari Bruno, bukan hanya hasil `curl`.                                                                                                                                               |
| Kontrak lokal juga dapat dijangkau         | `curl --max-time 8 --silent --show-error --write-out '\nHTTP %{http_code} in %{time_total}s\n' http://127.0.0.1:3000/api/health` menghasilkan body yang sama dan HTTP 200 (`0.015121s`). Ini pemeriksaan tambahan, terpisah dari bukti Bruno.                                                                                                                                                          |
| Koleksi bebas rahasia                      | Pemeriksaan file koleksi/panduan tidak menemukan URL PostgreSQL, bearer token, atau nilai credential. `Local.bru` hanya memiliki base URL loopback. `.env.local` tidak disentuh dan tetap di-ignore Git.                                                                                                                                                                                               |

## Instalasi dan pemeriksaan

| Perintah/tindakan                                                                                | Hasil                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flatpak remote-add --user --if-not-exists flathub https://flathub.org/repo/flathub.flatpakrepo` | LULUS · menyiapkan remote Flathub untuk instalasi user.                                                                                                     |
| `flatpak install --user --assumeyes flathub com.usebruno.Bruno`                                  | LULUS · instalasi selesai.                                                                                                                                  |
| `flatpak info --user com.usebruno.Bruno`                                                         | LULUS · Bruno `v4.3.0`, stable, instalasi user.                                                                                                             |
| Percobaan instalasi system-wide sebelumnya                                                       | GAGAL · executor menolak operasi mount FUSE (`Operation not permitted`). Instalasi user-level berhasil tanpa hak root; tidak perlu meminta otorisasi admin. |
| `bun run db:up`                                                                                  | LULUS · container PostgreSQL development berjalan.                                                                                                          |
| `bun run db:migrate`                                                                             | LULUS · migrasi development selesai.                                                                                                                        |
| `bun run dev --host 127.0.0.1`                                                                   | LULUS · Vite siap pada `http://127.0.0.1:3000/`; server dihentikan setelah smoke.                                                                           |
| `bun run check`                                                                                  | LULUS · Prettier memeriksa repo; semua file yang dicocokkan terformat.                                                                                      |
| `git diff --check`                                                                               | LULUS · exit 0.                                                                                                                                             |
| Pemindaian pola credential dan trailing whitespace pada koleksi/panduan                          | LULUS · tidak ada nilai credential berbentuk URL database/bearer atau whitespace akhir.                                                                     |

Typecheck, lint, build, dan suite Playwright tidak dijalankan: perubahan hanya menambah koleksi request/dokumentasi, tanpa perubahan source aplikasi. Tes otomatis API tetap tersedia sebagai `bun run test:api` dan tidak digantikan smoke manual Bruno.

## Keputusan dan keterbatasan

- Kegagalan mount FUSE pada instalasi system-wide dilewati dengan instalasi Flatpak user-level. Aplikasi desktop benar-benar terpasang dan digunakan.
- Format Bru yang disiapkan di repo dikenali Bruno sebagai koleksi Bru; UI menawarkan tindakan migrasi ke YAML, tetapi koleksi tidak dikonversi agar source text native yang dapat ditinjau tetap di Git.
- Folder repo dimasukkan ke workspace Bruno menggunakan bridge renderer karena dialog pemilih folder native tidak dapat dikendalikan pada host ini. Request dan assertion sesudahnya benar-benar dijalankan/ditampilkan oleh Bruno. Panduan tetap menjelaskan alur normal **Open Collection** untuk pemakaian manusia.
- Untuk eksekusi terverifikasi, Bruno sementara dibuka dengan remote debugging lokal `127.0.0.1:9222`; port tersebut ditutup sesudah smoke. Tidak ada konfigurasi debug di repo.
- Tidak ada screenshot yang diminta handoff. Tidak ada dependency aplikasi yang ditambahkan.

## Status akhir

- Environment: `.env.local` tidak diubah; Git mengabaikannya. Database development tetap berjalan sebagai service lokal.
- Server development dan port debug Bruno dihentikan setelah bukti diambil.
- Tidak ada commit, push, atau deploy.
- `git status --short --branch`:

  ```text
  ## codex/portfolio-rewrite...origin/codex/portfolio-rewrite
   M docs/guides/development.md
   M docs/guides/testing.md
  ?? api/
  ?? docs/agents/bruno-local-setup-tukang-handoff.md
  ?? docs/guides/bruno-local.md
  ```

- `git diff --check` exit 0. File `api/bruno/`, panduan, dan handoff baru belum staged; `git diff --stat` hanya menampilkan perubahan dua file tracked karena file baru masih untracked.

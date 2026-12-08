# Semua folder, artefak lokal, dan file konfigurasi

Inventaris ini melengkapi [CONTEXT-MAP](../../CONTEXT-MAP.md) dan [inventaris project](../agents/project-inventory.md). Diperiksa pada 8 Desember 2026. “Ignored” berarti tidak dilacak Git; **bukan** berarti aman dihapus. Folder/tool dapat muncul atau hilang setelah install/build/test. Periksa `git status --ignored --short` dan `.gitignore` sebelum membersihkan apa pun.

## Kalau ingin mengubah sesuatu, mulai dari sini

| Tujuan                                   | File/folder yang dibuka lebih dulu                                                                      | Hindari mulai dari                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Mengubah tombol, label, atau pesan error | `messages/id.json`, `messages/en.json`, lalu komponen yang memakai key                                  | `src/paraglide/` (hasil generate)                      |
| Mengubah halaman atau layout             | Route terkait di `src/routes/`, komponen fitur `src/modules/<fitur>/components/`, lalu `src/styles.css` | `dist/` (hasil build)                                  |
| Mengubah validasi/aturan API             | `src/routes/api/`, schema dan operasi server dalam modul terkait, tes pada `tests/api/`                 | Hanya mengubah form browser                            |
| Menambah kolom database                  | `src/database/schema.ts`, lalu buat dan tinjau SQL pada `drizzle/`                                      | Mengedit snapshot SQL yang lama tanpa memahami migrasi |
| Mengubah request manual                  | Handler API yang sebenarnya, tes, lalu file `.bru` di `api/bruno/`                                      | Mengira route baru otomatis membuat request Bruno      |
| Mengganti setup lokal                    | `package.json`, `.env.example`, `vite.config.ts`, Compose, atau config yang relevan                     | `.env.local` pribadi atau `.codex/` mesin tertentu     |

## Manual, generated, dan ignored adalah hal berbeda

“Generated” menerangkan **cara file dibuat**; “ignored” menerangkan **apakah Git melacaknya**. File hasil generate bisa tetap dilacak dan harus direview. File ignored bisa berisi data penting.

| Contoh                                                             | Dibuat/diedit bagaimana                      | Status Git dan perlakuan                                                                                     |
| ------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `src/routes/`, komponen `src/modules/`, `messages/*.json`, dokumen | Ditulis manusia                              | Source yang ditinjau dan dilacak.                                                                            |
| `src/routeTree.gen.ts`                                             | Dibuat TanStack dari file route              | Dilacak Git; jangan edit manual. Perubahan route dapat memperbaruinya.                                       |
| `drizzle/*.sql`, `drizzle/meta/*.json`                             | Dibuat Drizzle Kit setelah perubahan schema  | Dilacak Git; manusia meninjau SQL/snapshot sebelum migrasi/commit.                                           |
| `src/paraglide/`                                                   | Dibuat dari pesan/config Inlang              | Folder lokal generated dan diabaikan; edit `messages/`, lalu compile.                                        |
| `.env.local`                                                       | Dibuat dari `.env.example`, lalu diisi lokal | Diabaikan Git dan rahasia; simpan mode `0600`. Jangan menghapus/menampilkan untuk troubleshooting.           |
| `.tools/state/uploads/dev/` dan `/test/`                           | Ditulis aplikasi/tes                         | Diabaikan Git, tetapi berisi data runtime. Dev dan test harus tetap terpisah; backup file dev yang bernilai. |
| `node_modules/`, `dist/`, `test-results/`, `playwright-report/`    | Install, build, atau tes                     | Diabaikan dan dapat dibuat ulang, kecuali laporan/screenshot diperlukan sebagai bukti lokal.                 |
| `.playwright-mcp/`                                                 | Sesi inspeksi browser MCP                    | Diabaikan; dapat memuat screenshot atau isi halaman, jadi tinjau sebelum dibagikan.                          |

**Analogi:** `src/routeTree.gen.ts` seperti daftar ruangan yang dicetak dari denah sumber: hasil cetaknya dilacak agar perubahan route tampak di review, tetapi edit sumbernya tetap di file route. `.env.local` seperti kunci gudang: tidak dilacak Git, tetapi tetap harus dijaga, bukan dibuang sembarangan.

## Folder aplikasi dan repo

Root repo `.` memuat konfigurasi dan folder di bawah ini. `src/` adalah source aplikasi, `scripts/` utilitas operasi, `tests/` tes, `docs/` dokumentasi, `drizzle/` migrasi, `docker/` infrastruktur lokal, dan `public/` aset statis. `.github/` disiapkan untuk CI; subfolder `workflows/` saat ini kosong.

| Lokasi                                                 | Isi, pemilik, dan kapan disentuh                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.git/`                                                | Metadata dan riwayat Git lokal; jangan edit manual.                                                                                                                                                                                                                                               |
| `.github/workflows/`                                   | Tempat workflow CI; saat inventaris ini dibuat belum ada file workflow di dalamnya.                                                                                                                                                                                                               |
| `.agents/skills/`                                      | Skill agen lokal (mandor, tukang, desain, copywriting, GSAP core/timeline/ScrollTrigger/plugins/react/performance/frameworks/utils, engineering). Sebagian besar instalasi diabaikan Git; hanya skill/workflow khusus proyek yang dilacak sesuai `.gitignore`. Baca `SKILL.md` saat sesuai tugas. |
| `.codex/`                                              | `config.toml` dan `hooks.json` khusus instalasi Codex lokal, diabaikan Git; berisi path mesin dan hook. Jangan salin mentah ke mesin lain.                                                                                                                                                        |
| `.tools/`                                              | Binary RTK/TokenEconomizer dan `state/` untuk runtime/upload/artefak audit; diabaikan Git. `state/uploads/dev` dan `state/uploads/test` harus terpisah. Data upload perlu backup jika bernilai.                                                                                                   |
| `.playwright-mcp/`                                     | Log console, snapshot YAML, screenshot PNG hasil inspeksi MCP; ignored, dapat memuat tampilan/data dari sesi.                                                                                                                                                                                     |
| `.tanstack/tmp/`                                       | Cache/temporary TanStack Router/Start saat dev/build; generated, bukan source.                                                                                                                                                                                                                    |
| `node_modules/`                                        | Dependency dari `bun install`; generated, dapat dibuat lagi dari lockfile.                                                                                                                                                                                                                        |
| `dist/client/`, `dist/server/`                         | Hasil build produksi; generated. Jangan edit untuk mengubah aplikasi.                                                                                                                                                                                                                             |
| `test-results/`, `playwright-report/`                  | Hasil/screenshot/trace/report Playwright; generated dan ignored.                                                                                                                                                                                                                                  |
| `project.inlang/cache/`                                | Cache compiler/plugin pesan; generated dan ignored.                                                                                                                                                                                                                                               |
| `src/paraglide/`                                       | Kode runtime terjemahan generated dari `messages/` dan Inlang; ignored, jangan edit.                                                                                                                                                                                                              |
| `src/assets/`                                          | Direktori kosong saat ini; untuk aset source bawaan yang diproses bundler bila diperlukan.                                                                                                                                                                                                        |
| `src/config/`                                          | Direktori kosong saat ini; jangan menaruh env secret atau membuat lapisan config spekulatif.                                                                                                                                                                                                      |
| `src/styles/`                                          | Direktori kosong saat ini; gaya aktual di `src/styles.css`.                                                                                                                                                                                                                                       |
| `src/components/ui/`                                   | Primitive UI lintas fitur.                                                                                                                                                                                                                                                                        |
| `src/database/`                                        | Schema bisnis/auth dan koneksi server PostgreSQL.                                                                                                                                                                                                                                                 |
| `src/integrations/filesystem/`                         | Adapter media filesystem lokal.                                                                                                                                                                                                                                                                   |
| `src/lib/`                                             | Helper bersama.                                                                                                                                                                                                                                                                                   |
| `src/modules/admin/`                                   | Shell admin.                                                                                                                                                                                                                                                                                      |
| `src/modules/auth/`                                    | Auth dan pemeriksaan pemilik.                                                                                                                                                                                                                                                                     |
| `src/modules/media/`                                   | Upload dan akses media.                                                                                                                                                                                                                                                                           |
| `src/modules/profile/`                                 | Profil publik/admin.                                                                                                                                                                                                                                                                              |
| `src/modules/projects/`                                | Proyek publik/admin.                                                                                                                                                                                                                                                                              |
| `src/modules/seo/`                                     | Metadata dan indexing.                                                                                                                                                                                                                                                                            |
| `src/routes/api/`                                      | Endpoint HTTP; `src/routes/` lainnya halaman dan resource SEO.                                                                                                                                                                                                                                    |
| `tests/api/`, `tests/auth/`, `tests/fixtures/`         | Tes Playwright, tes target DB, dan fixture sintetis.                                                                                                                                                                                                                                              |
| `scripts/auth/`, `scripts/database/`, `scripts/media/` | Operasi lokal sesuai nama; baca script sebelum menjalankan tindakan yang mengubah data.                                                                                                                                                                                                           |
| `drizzle/meta/`                                        | Snapshot dan jurnal migrasi generated; dilacak Git walau dikecualikan dari Prettier.                                                                                                                                                                                                              |
| `messages/`, `project.inlang/`                         | Pesan UI dan konfigurasi compiler i18n.                                                                                                                                                                                                                                                           |
| `public/`                                              | Static asset bawaan; bukan upload runtime.                                                                                                                                                                                                                                                        |
| `docker/`                                              | Init database test untuk container baru.                                                                                                                                                                                                                                                          |
| `docs/agents/`, `docs/runbooks/`, `docs/guides/`       | Keputusan/audit agent, prosedur operasi, dan panduan manual.                                                                                                                                                                                                                                      |

## File konfigurasi di root

Rincian `.tools/` yang diabaikan Git: `.tools/bin/` menampung binary RTK; `.tools/tokeneconomizer/` menampung bundle upstream agent; `.tools/state/rtk/` dan `.tools/state/tokeneconomizer/` menampung state/log agent. `.tools/state/uploads/dev/` dan `.tools/state/uploads/test/` menyimpan byte media runtime yang harus terpisah. `.tools/state/wave-8/`, `.tools/state/wave-8-restore/`, dan `.tools/state/wave-9/` adalah bukti/scratch audit sebelumnya; periksa sebelum cleanup karena dapat berisi screenshot atau data hasil restore.

`.env.local` di root repo adalah file konfigurasi aktif berisi rahasia; file ini diabaikan Git dan harus bermode `0600`. PostgreSQL disimpan dalam Docker named volume `postgres_data`, bukan di folder repo. `db:down` mempertahankan volume; `docker compose down -v` menghapusnya.

`docs/agents/tooling.md` dan `docs/agents/tooling-lock.json` adalah catatan/pin sumber tool agent lokal yang diabaikan Git pada checkout ini; keduanya bukan konfigurasi runtime web.

| File                   | Arti dan cara mengubah                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`         | Daftar dependency dan script resmi. Ubah saat menambah paket/perintah, lalu perbarui `bun.lock`.                                               |
| `bun.lock`             | Resolusi dependency Bun; generated oleh install/add, dilacak Git. Jangan edit manual.                                                          |
| `.env.example`         | Template semua kunci yang diperlukan lokal; boleh dilacak, **tanpa rahasia nyata**. Salin ke `.env.local` di root repo untuk penggunaan aktif. |
| `.gitignore`           | Menentukan source vs artefak/rahasia yang tidak dilacak. `AGENTS.md`, `RTK.md`, beberapa tooling lokal juga diabaikan.                         |
| `.prettierrc.json`     | Single quote, tanpa semicolon, lebar 100, dan aturan format lain.                                                                              |
| `.prettierignore`      | Mengecualikan generated route tree, Paraglide/cache, dan SQL/snapshot Drizzle dari formatting.                                                 |
| `eslint.config.js`     | Konfigurasi TanStack ESLint dan pengecualian source generated/tooling; beberapa aturan diatur khusus proyek.                                   |
| `tsconfig.json`        | TypeScript strict, alias `#/*` dan `@/*`, target ES2022, `noEmit`.                                                                             |
| `tsr.config.json`      | Target React untuk generator TanStack Router.                                                                                                  |
| `vite.config.ts`       | Plugin Paraglide, TanStack Start, React, Tailwind; pola URL `/id` dan `/en`; entry server.                                                     |
| `drizzle.config.ts`    | Dialek PostgreSQL, lokasi schema/migrasi, membaca `DATABASE_URL_DEV`. Hanya jalankan dengan env benar.                                         |
| `playwright.config.ts` | Lokasi tes, 1 worker, base URL, empat server test, pemisahan upload dan DB.                                                                    |
| `docker-compose.yml`   | PostgreSQL 17 lokal, port loopback, healthcheck, named volume, init script test DB.                                                            |
| `components.json`      | Konfigurasi CLI shadcn: gaya base-nova, alias path, CSS Tailwind, ikon Lucide.                                                                 |
| `README.md`            | Pintu masuk proyek, jalur baca, quick start, dan tautan panduan lengkap di `docs/guides/`.                                                     |
| `CONTEXT-MAP.md`       | Navigasi arsitektur aktual dan tautan ke seluruh panduan.                                                                                      |
| `AGENTS.md`            | Aturan kerja agent lokal; saat ini ignored oleh Git. Tidak mengubah runtime web.                                                               |
| `RTK.md`               | Integrasi output command RTK untuk agent; saat ini ignored oleh Git.                                                                           |
| `prompt.txt`           | Catatan/prompt lokal yang diabaikan Git; bukan konfigurasi aplikasi. Perlakukan sebagai data pribadi.                                          |

## File konfigurasi di subfolder

| File                                           | Arti                                                                                  |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| `project.inlang/settings.json`                 | Base locale `id`, locale `id/en`, plugin Inlang dan pola `messages/{locale}.json`.    |
| `messages/id.json`, `messages/en.json`         | Source pesan UI; edit keduanya untuk label baru.                                      |
| `docker/postgres/init-test-db.sh`              | Membuat `andri_test` **hanya** ketika volume Postgres baru diinisialisasi.            |
| `.codex/config.toml`                           | PATH lokal yang menyertakan wrapper `scripts/`; machine specific dan ignored.         |
| `.codex/hooks.json`                            | Event hook lokal RTK/TokenEconomizer; machine specific dan ignored.                   |
| `scripts/configure-agent-hooks.py`             | Skrip lokal untuk membuat ulang konfigurasi agent setelah checkout dipindah; ignored. |
| `scripts/rtk`, `scripts/te`, `scripts/te-hook` | Wrapper tool agent yang diabaikan Git; bukan dependency web.                          |
| `drizzle/*.sql`, `drizzle/meta/*.json`         | Migrasi dan sejarah schema; generator membuatnya, manusia mereview SQL sebelum apply. |
| `src/routeTree.gen.ts`                         | Generator TanStack Router; dilacak Git tetapi tidak diedit manual.                    |
| `src/router.tsx`, `src/server.ts`              | Konfigurasi runtime routing dan server/middleware locale.                             |
| `src/styles.css`                               | Konfigurasi CSS Tailwind/shadcn serta gaya aplikasi.                                  |

## Aturan praktis

- **Edit manual:** source `src/` selain generated, `messages/`, schema, config, dokumen, tes.
- **Review sebelum commit:** SQL/snapshot migrasi, `bun.lock`, perubahan format besar, `git status --short`.
- **Jangan commit:** `.env.local`, `.env` berisi credential, `.tools/state/`, upload, log/screenshot MCP, `node_modules`, `dist`, hasil tes.
- **Jangan edit manual:** `src/paraglide/`, `src/routeTree.gen.ts`, `.tanstack/tmp/`, `node_modules`, `dist`.
- **Jangan hapus tanpa backup:** volume PostgreSQL Docker, direktori upload dev, backup privat di luar repo.

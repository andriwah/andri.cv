# Handoff tukang — revisi dokumentasi pemula

Tanggal: 5 Desember 2026 · Branch: `codex/portfolio-rewrite`
Mandat: [audit ulang](./beginner-documentation-reaudit.md) · [audit awal](./beginner-documentation-audit.md) · [handoff](./beginner-documentation-handoff.md)

## Cakupan

- Merevisi README, peta kode, glossary, tujuh panduan, runbook restore, indeks agent, dan status master plan agar dapat dibaca dari nol serta cocok dengan source/config saat ini.
- Menambahkan pelajaran pencegahan dokumentasi pada skill coder/tukang.
- Revisi audit ulang: melengkapi semua package persis dari `package.json`, memindahkan lokasi contoh `createServerFn` ke file deklarasinya, dan membuat jalur restore aman terhadap kegagalan.
- `docs/agents/beginner-documentation-reaudit.md` sudah berada sebagai file untracked saat mulai; dipakai sebagai mandat dan tidak diedit.
- Di luar cakupan: source aplikasi, migrasi, data development/test, request Bruno, fitur, deployment, commit/push.
- Penyimpangan: tidak ada.

## Perubahan

| File                                              | Perubahan dan alasan                                                                                                                                                                                                   |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                       | Pintu masuk ringkas, dua jenis pengguna, jalur baca, quick start portabel, batas konten dan tes.                                                                                                                       |
| `CONTEXT-MAP.md`                                  | Model browser → route → module/server → PostgreSQL/upload dengan jejak request publik dan save/publish nyata.                                                                                                          |
| `docs/guides/glossary.md`                         | Glosarium pemula dengan definisi, analogi singkat, padanan file/route proyek, dan batas analogi.                                                                                                                       |
| `docs/guides/local-a-to-z.md`                     | Setup baru dari `.env.example`, tanpa menimpa env lama, DB dev/test, owner, health, pemulihan akses, dan bantuan gagal.                                                                                                |
| `docs/guides/workflow.md`                         | Cerita proyek sintetis sebelum save, sesudah draft, dan sesudah publish untuk ID/EN, dengan tabel/route/test.                                                                                                          |
| `docs/guides/development.md`                      | Jejak form FE → request → route/auth/schema → server → Drizzle/PostgreSQL; UI copy dan konten CMS dibedakan.                                                                                                           |
| `docs/guides/testing.md`                          | Arti tes HTTP, browser, MCP, assertion health, isolasi runner, dan recovery tes.                                                                                                                                       |
| `docs/guides/bruno-local.md`                      | Istilah HTTP/environment/status/cookie, GET health nyata, penambahan request manual, dan batas sesi/read-only versus mutasi.                                                                                           |
| `docs/guides/libraries.md`                        | Matriks 17 dependency dan 16 devDependency dengan nama persis, fungsi, lokasi konfigurasi/import, dan waktu penggunaan; membedakan server function dari operasi database.                                              |
| `docs/guides/folders-and-config.md`               | “Mulai dari file ini” per jenis pekerjaan; source/generated/ignored/persistent dipisahkan dengan perlakuan Git.                                                                                                        |
| `docs/runbooks/local-portfolio-backup-restore.md` | Backup pasangan DB/upload; subshell agar `set -eu` tidak mengubah shell pemanggil; identifier dicetak sebelum aksi; scratch terpisah dan cleanup terikat ke artefak yang dibuat; jalur pemulihan manual memakai guard. |
| `docs/agents/README.md`                           | Indeks acuan saat ini, keputusan yang masih menunggu Andri, operasi lokal, dan arsip wave/audit.                                                                                                                       |
| `docs/agents/portfolio-master-plan.md`            | Status terkini dipisahkan dari keputusan terbuka; histori Wave 1–9 tetap dipertahankan.                                                                                                                                |
| `.agents/skills/coder-tukang/LESSONS.md`          | Pelajaran audit: jalur baca, contoh tertelusur, verifikasi command, generated vs ignored, backup scratch.                                                                                                              |

## Bukti kriteria dan temuan audit

| Kriteria/temuan             | Bukti yang dapat diperiksa                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Model pemula dan navigasi   | README + glossary + `CONTEXT-MAP.md`; publik: `GET /api/projects/id` → `$locale` route → `listPublishedProjects` → `project_publications`; admin: komponen editor → `PUT /api/admin/projects/:projectId` → `saveProjectDraft` → `project_drafts`.                                                                                                                                        |
| Setup portabel              | `local-a-to-z.md` memakai `.env.example` → `.env.local`; scripts aktual di `package.json`; database/test env dibandingkan dengan `.env.example`, `docker-compose.yml`, dan `playwright.config.ts`. Command copy memakai `--no-clobber`.                                                                                                                                                  |
| Draft/preview/publish ID/EN | `workflow.md` menunjukkan teks sintetis sebelum Save, setelah draft (preview privat/public belum berubah), setelah Publish; sumber: `tests/api/projects.spec.ts`, `src/routes/api/admin/projects/$projectId.ts`, route publish, dan modul server proyek.                                                                                                                                 |
| Runbook restore             | `local-portfolio-backup-restore.md` mengarsipkan DB+upload ke direktori timestamp yang gagal dibuat jika sudah ada, membuat database bernama scratch dan root restore terpisah, membandingkan snapshot proyek/profil, metadata media, dan jumlah file, lalu mengarahkan pemeriksaan aplikasi penuh ke `bun run db:verify:restore`. Tidak ada restore yang dijalankan pada data pengguna. |
| Testing dan Bruno           | Contoh `GET /api/health` dan assertion cocok dengan `tests/api/health.spec.ts` serta `api/bruno/Public/Health.bru`. Bruno tetap manual, sesi owner eksplisit + GET admin read-only diperbolehkan, mutasi portfolio tidak jadi smoke pada `andri_dev`; MCP dibedakan dari runner.                                                                                                         |
| Library/folder/config       | Nama paket diperiksa pada `package.json`; lokasi diperiksa pada source; kategori ignored/generated diperiksa pada `.gitignore`, `src/paraglide/.gitignore`, `git ls-files`, dan Git ignore status.                                                                                                                                                                                       |
| Pemetaan package            | Pemeriksaan Python mencocokkan semua nama exact dalam `package.json` ke `libraries.md`: 17/17 `dependencies` dan 16/16 `devDependencies` ada. Daftar yang dibandingkan ada pada tabel verifikasi di bawah.                                                                                                                                                                               |
| Lokasi server function      | `createServerFn` untuk proyek dideklarasikan di `src/routes/projects.index.tsx` dan `src/routes/projects.$slug.tsx`; profil di `src/modules/profile/server/public-profile.functions.ts`. `projects.server.ts` berisi operasi domain/DB dan tidak mendeklarasikan `createServerFn`.                                                                                                       |
| Status rencana              | `portfolio-master-plan.md` mengacu audit Wave 9 lulus dan `portfolio-content-readiness.md`; konten final, aset, motion, domain, dan deployment masih ditandai terbuka.                                                                                                                                                                                                                   |

### Matriks package yang dicocokkan

| Bagian `package.json`     | Nama persis yang dicocokkan dengan `docs/guides/libraries.md`                                                                                                                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dependencies` · 17/17    | `@base-ui/react`, `@tanstack/react-form`, `@tanstack/react-router`, `@tanstack/react-start`, `@tiptap/react`, `@tiptap/starter-kit`, `better-auth`, `class-variance-authority`, `cn`, `drizzle-orm`, `lucide-react`, `pg`, `react`, `react-dom`, `shadcn`, `sharp`, `zod`         |
| `devDependencies` · 16/16 | `@inlang/paraglide-js`, `@inquirer/prompts`, `@playwright/test`, `@tailwindcss/vite`, `@tanstack/eslint-config`, `@types/node`, `@types/pg`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `drizzle-kit`, `eslint`, `prettier`, `tailwindcss`, `typescript`, `vite` |

### Bukti jalur gagal restore

Blok runbook dieksekusi dalam harness sementara di `/tmp` dengan file upload sintetis dan executable `docker` tiruan; tidak ada koneksi Docker/PostgreSQL atau data portfolio yang dipakai. Harness memaksa lima hasil: sukses, `pg_dump` gagal, `createdb` gagal, `pg_restore` gagal, dan `dropdb` cleanup gagal. Setiap run memeriksa shell pemanggil tetap hidup, arsip backup tidak terhapus, upload scratch dibersihkan, dan cleanup database hanya dipanggil setelah `createdb` berhasil. Blok pemulihan manual juga diuji: nama `andri_dev` ditolak sebelum Docker dipanggil, sedangkan nama scratch yang tepat hanya menghapus folder scratch yang menjadi anak langsung dari parent tercatat. `SIGKILL` tidak diuji; jika trap tidak berjalan, panduan memakai identifier preflight dan guard cleanup manual.

| Titik gagal                                                          | Hasil cleanup yang diuji/dijelaskan                                                                                                                                                          |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Direktori arsip dengan timestamp sudah ada                           | `mkdir` tanpa `-p` untuk `BACKUP_DIR` gagal; isi arsip yang ada tidak ditimpa.                                                                                                               |
| `pg_dump` atau pembuatan arsip gagal sebelum database scratch dibuat | Trap tidak mencoba `dropdb`; root upload scratch dibersihkan dan direktori backup parsial dipertahankan agar tidak ada data yang terhapus diam-diam.                                         |
| `createdb` gagal                                                     | Flag database belum aktif, jadi cleanup tidak menjalankan `dropdb`; root upload scratch yang dibuat dihapus.                                                                                 |
| `pg_restore`, query, atau perbandingan gagal setelah database dibuat | EXIT trap menjatuhkan database scratch tepat yang dibuat serta menghapus root upload scratch; arsip backup dipertahankan.                                                                    |
| Cleanup database/upload gagal                                        | Handoff output menyebut identifier tepat; operator dapat memakai block recovery dengan guard prefix/path dan mengulang cleanup.                                                              |
| Proses mati mendadak sebelum trap selesai                            | Variabel shell mungkin hilang, tetapi output preflight sudah mencetak parent, nama database, dan path upload; cleanup manual memakai nilai literal itu, tanpa wildcard atau menghapus arsip. |

## Pemeriksaan

| Perintah                                     | Hasil aktual                                                                                                                                                                                        |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                              | LULUS · exit 0 · `All matched files use Prettier code style!`.                                                                                                                                      |
| `git diff --check`                           | LULUS · exit 0 · tidak ada whitespace error pada diff terlacak. Pemeriksaan tambahan di bawah mencakup file baru yang belum tracked.                                                                |
| Pemeriksaan link Markdown lokal + whitespace | LULUS · 16 file Markdown diperiksa (15 file perubahan/baru serta audit mandat untracked yang dipertahankan); tautan/anchor resolve dan tidak ada trailing whitespace.                               |
| Sintaks blok shell runbook (`bash -n`)       | LULUS · 3 blok shell runbook lolos parse.                                                                                                                                                           |
| Pemeriksaan matriks package                  | LULUS · Python mencocokkan 17 dependency + 16 devDependency dari `package.json` ke nama package persis di `libraries.md`.                                                                           |
| Pemeriksaan lokasi `createServerFn`          | LULUS · deklarasi proyek ada di dua route proyek dan deklarasi profil di `public-profile.functions.ts`; operasi proyek tidak mendeklarasikannya.                                                    |
| Harness jalur cleanup sintetis               | LULUS · 5 jalur (sukses, dump gagal, createdb gagal, restore gagal, cleanup gagal) + guard manual diuji dengan mock/temp; tidak ada Docker/DB/data portfolio nyata.                                 |
| Perubahan source aplikasi/test/migrasi       | Tidak ada · `git diff --name-only -- src tests drizzle package.json bun.lock` menghasilkan output kosong.                                                                                           |
| Typecheck/lint/build/Playwright/database     | Tidak dijalankan: hanya dokumentasi dan lesson skill berubah; handoff mengecualikan gate aplikasi kecuali ada perubahan kode. Tidak menjalankan mutasi DB/restore nyata agar data lokal tetap utuh. |

## Keputusan teknis

- Jalur setup utama menggunakan `.env.example` ke `.env.local`, tidak bergantung file parent khusus mesin Andri dan tidak menimpa `.env.local` yang ada.
- Runbook membedakan pembandingan arsip pengguna pada scratch dari verifier aplikasi penuh yang hanya menggunakan fixture sintetis dan `andri_test`.
- Request Bruno tidak otomatis dibuat dari route. Smoke di Local terbatas pada sesi owner yang dilakukan sadar, GET sesi/private-check/read admin, lalu logout; perubahan portfolio tetap diuji melalui Playwright pada database test.
- Generated tidak disamakan dengan ignored: `src/routeTree.gen.ts` serta file migrasi generated tetap dilacak dan direview.

## Screenshot

- Desktop: tidak diminta
- Mobile: tidak diminta

## Status akhir

- Hal yang masih terbuka: audit mandor atas dokumentasi; persetujuan konten/aset personal, motion, domain, dan operasional deployment tetap mengikuti brief sumber.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch` saat handoff:

  ```text
  ## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 1]
   M .agents/skills/coder-tukang/LESSONS.md
   M CONTEXT-MAP.md
   M README.md
   M docs/agents/portfolio-master-plan.md
   M docs/guides/bruno-local.md
   M docs/guides/development.md
   M docs/guides/folders-and-config.md
   M docs/guides/libraries.md
   M docs/guides/local-a-to-z.md
   M docs/guides/testing.md
   M docs/guides/workflow.md
   M docs/runbooks/local-portfolio-backup-restore.md
  ?? docs/agents/README.md
  ?? docs/agents/beginner-documentation-reaudit.md
  ?? docs/agents/beginner-documentation-tukang-handoff.md
  ?? docs/guides/glossary.md
  ```

- `git diff --check`: LULUS · exit 0.
- Siap untuk audit mandor. Berhenti di scope dokumentasi; tidak commit, push, atau deploy.

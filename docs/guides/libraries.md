# Library dan tool yang dipakai

Sumber inventaris adalah `package.json` pada 4 Desember 2026. Versi persis yang terpasang dikunci oleh `bun.lock`; `^` di `package.json` berarti rentang versi yang diizinkan, bukan jaminan versi terkini. Contoh lokasi di bawah menunjuk penerapan yang **ada**, bukan anjuran untuk memakai semua library pada setiap fitur.

## Runtime FE dan full stack

| Paket                                  | Kegunaan                                                                   | Penerapan di repo                                                                                              |
| -------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `react`, `react-dom`                   | Komponen, state lokal, render browser/server.                              | `src/modules/*/components/`, route `.tsx`.                                                                     |
| `@tanstack/react-start`                | Server rendering, server functions, entry dan handler full stack React.    | `vite.config.ts`, `src/server.ts`, `createServerFn` pada loader profil/proyek.                                 |
| `@tanstack/react-router`               | File based routing, loader, navigasi, head, parameter URL.                 | `src/routes/`, `src/router.tsx`, generated `src/routeTree.gen.ts`.                                             |
| `@tanstack/react-form`                 | State form, field, submit dan validasi client.                             | Editor profil/proyek. Pasangkan skema Zod di `validators`; server tetap memvalidasi.                           |
| `zod`                                  | Kontrak/validasi data tidak tepercaya dan tipe hasil inferensi.            | `modules/profile/schemas.ts`, `modules/projects/schemas.ts`, `modules/auth/schemas.ts`.                        |
| `@inlang/paraglide-js`                 | Compiler/runtime pesan antarmuka ID/EN dan URL locale.                     | `messages/*.json`, `project.inlang/settings.json`, `vite.config.ts`, `src/server.ts`; output `src/paraglide/`. |
| `tailwindcss`, `@tailwindcss/vite`     | Utility CSS v4 dan integrasi Vite.                                         | `src/styles.css` mengimpor Tailwind; utility class di komponen.                                                |
| `shadcn`                               | CLI/stylesheet sistem komponen, bukan library state atau framework render. | `components.json`, `@import 'shadcn/tailwind.css'` di `src/styles.css`, primitive `src/components/ui/`.        |
| `@base-ui/react`                       | Primitive aksesibel untuk UI shadcn yang dipilih.                          | `src/components/ui/button.tsx`, `input.tsx`.                                                                   |
| `class-variance-authority`             | Variasi class komponen menurut props.                                      | Variant `Button` di `src/components/ui/button.tsx`.                                                            |
| `cn`                                   | Menggabungkan class CSS.                                                   | `src/lib/utils.ts`, primitive UI.                                                                              |
| `lucide-react`                         | Paket ikon yang terkonfigurasi untuk shadcn.                               | `components.json` memilih `lucide`; tidak perlu memaksa ikon baru bila halaman saat ini tidak mengimpornya.    |
| `@tiptap/react`, `@tiptap/starter-kit` | Editor rich text artikel proyek.                                           | `modules/projects/components/rich-editor.tsx`; JSON divalidasi server.                                         |

**Batas penggunaan:** TanStack Start sudah bisa membuat API melalui route server; tidak perlu Next.js. TanStack Query **tidak terpasang**. Redux/Zustand **tidak terpasang**; data persisten di server/DB, state interaksi dekat komponen, locale/slug di URL.

## Runtime backend

| Paket         | Kegunaan                                                                | Penerapan di repo                                                                                                                                               |
| ------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `better-auth` | Login email/password, sesi cookie, tabel auth; signup publik dimatikan. | `modules/auth/server/auth.server.ts`, `modules/auth/client.ts`, route `api/auth/$.ts`. Otorisasi owner adalah pemeriksaan tambahan di `owner-access.server.ts`. |
| `drizzle-orm` | Query typed, transaksi, model tabel PostgreSQL.                         | `src/database/schema.ts`, `db.server.ts`, operasi server fitur.                                                                                                 |
| `pg`          | Driver/pool PostgreSQL Node yang dipakai Drizzle.                       | `src/database/db.server.ts`.                                                                                                                                    |
| `sharp`       | Membaca metadata dan memvalidasi gambar upload.                         | `modules/media/server/media.server.ts`.                                                                                                                         |

Password tidak “dienkripsi dengan JWT”. Better Auth menangani hashing password dan sesi; `OWNER_USER_ID` menentukan satu pemilik yang boleh mengakses admin. File upload disimpan di filesystem, sementara metadata dan referensinya di PostgreSQL.

## Development, kualitas, dan tes

| Paket/tool                                                     | Kegunaan                                                       | Cara memakai                                                                                      |
| -------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `bun` (tool eksternal)                                         | Install dependency, menjalankan script/runtime lokal.          | `bun install --frozen-lockfile`, `bun run ...`; lockfile `bun.lock`.                              |
| `vite`, `@vitejs/plugin-react`                                 | Dev server, build, plugin React/Fast Refresh.                  | `vite.config.ts`; `bun run dev`, `bun run build`, `bun run preview`.                              |
| `typescript`                                                   | Pemeriksaan tipe strict; tidak mengeluarkan JS pada typecheck. | `tsconfig.json`, `bun run typecheck`.                                                             |
| `drizzle-kit`                                                  | Membuat serta menerapkan migrasi SQL.                          | `drizzle.config.ts`, `bun run db:generate`, `bun run db:migrate`.                                 |
| `@playwright/test`                                             | Test runner HTTP/browser dan assertion.                        | `playwright.config.ts`, `tests/api/`, `bun run test:api`.                                         |
| `eslint`, `@tanstack/eslint-config`                            | Pemeriksaan gaya dan masalah kode.                             | `eslint.config.js`, `bun run lint`.                                                               |
| `prettier`                                                     | Format/check source, Markdown, konfigurasi.                    | `.prettierrc.json`, `.prettierignore`, `bun run check`, `bun run format`.                         |
| `@inquirer/prompts`                                            | Input terminal tersembunyi untuk provision/recover owner.      | `scripts/auth/provision-owner.ts`, `recover-owner.ts`.                                            |
| `@types/node`, `@types/pg`, `@types/react`, `@types/react-dom` | Deklarasi TypeScript untuk runtime/driver/React.               | Dipakai compiler; tidak diimpor sebagai fitur aplikasi.                                           |
| Docker Compose (tool eksternal)                                | PostgreSQL 17 lokal dengan volume dan database test.           | `docker-compose.yml`, `docker/postgres/init-test-db.sh`, `bun run db:up/down`.                    |
| Playwright MCP (tool agent opsional)                           | Inspeksi browser interaktif.                                   | Bukan pengganti `@playwright/test`; artefak di `.playwright-mcp/`.                                |
| RTK/TokenEconomizer/skills (tool agent lokal)                  | Membantu workflow agent, tidak masuk runtime portfolio.        | `scripts/rtk`, `scripts/te*`, `.agents/skills/`, `.codex/`; lihat `docs/agents/tooling.md` lokal. |

## Memilih library saat membuat fitur

- Butuh halaman atau API baru: route TanStack Router/Start, modul fitur, Zod, dan operasi Drizzle bila ada data.
- Butuh form admin: TanStack Form + Zod + primitive UI yang sudah ada; validasi ulang di server.
- Butuh teks UI dua bahasa: pesan Paraglide; butuh isi profil/proyek dua bahasa: field ID/EN di database.
- Butuh editor artikel: Tiptap hanya untuk body artikel, bukan untuk seluruh field.
- Butuh gambar/PDF: modul media + adapter filesystem; jangan menambah upload langsung ke `public/`.
- Butuh icon: cek apakah membantu makna UI sebelum mengimpor Lucide.
- Butuh caching/client global state: ukur kebutuhan terlebih dulu; belum ada paket global state/query cache di proyek.

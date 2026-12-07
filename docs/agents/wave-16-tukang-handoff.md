# Wave 16 Tukang Handoff — Slicing Section 03 Tech Stack

Tanggal: 7 Desember 2026
Branch: `codex/portfolio-rewrite`
Baseline audit pertama: `e57f955` · Baseline revisi audit ulang: `836be91`

## Ringkasan perubahan

Mengganti Section `03` pada beranda publik ([public-profile.tsx](../../src/modules/profile/components/public-profile.tsx)) dari `.editorial-facts` (Pendidikan + chip Current stack) menjadi `TechStackSection` (`<section id="stack" aria-labelledby="stack-title">`) sesuai [wave-16-handoff.md](./wave-16-handoff.md):

1. **Pendidikan dikeluarkan dari beranda publik**, dan Section `04` tetap `ProfileContact` (`#contact`).
2. **`TechStackSection` dirender di `PublicHome` pada kondisi kosong (`profile === null`), terbit, maupun `isPreview`** agar langsung tampil di beranda lokal.
3. **Tipografi & token tema dari [src/styles.css](../../src/styles.css)** tanpa menambah selector CSS komponen baru:
   - Kicker: `03 · KAPABILITAS TEKNIS` (`id`) / `03 · TECHNICAL STACK` (`en`).
   - Judul `h2#stack-title` (Opsi 1): `Fondasi yang` _`saya andalkan.`_ (`id`) / `Crafted with` _`the right tools.`_ (`en`), dengan frasa pembuka memakai `font-editorial-heavy leading-editorial-display tracking-editorial-about` dan frasa penutup memakai `font-editorial-serif font-normal italic`.
   - Daftar semantik (`<dl>`) 4 baris dipisahkan `border-editorial-rule`: `Frontend`, `Backend`, `Arsitektur & Kualitas` / `Architecture & Quality`, dan `Infra & Tools`. Kolom kiri label uppercase kecil, kolom kanan 5 frasa _Lorem ipsum_ pendek dipisahkan `·` (`aria-hidden="true"`). Grid 2 kolom di desktop/tablet (`min-[761px]`) dan menumpuk rapi di mobile (`max-[760px]`) tanpa horizontal overflow hingga `320px`.
4. **Lokalisasi Paraglide** ditambahkan ke [messages/id.json](../../messages/id.json) dan [messages/en.json](../../messages/en.json) lalu dikompilasi melalui `bun run typecheck`.
5. **Tes Playwright** di [tests/api/profile.spec.ts](../../tests/api/profile.spec.ts) diperbarui untuk menghapus ekspektasi Education di Home publik dan menambahkan pengujian Section `03`.

## Revisi audit ulang

Menanggapi [wave-16-reaudit.md](./wave-16-reaudit.md). Implementasi Section `03` tidak diubah; revisi hanya pada tes dan dokumen ini.

- **State deterministik:** tes `section 03 tech stack ...` sekarang dibungkus `withPreservedProfileState`. Fase **(a) kosong** memanggil `clearPublication()`; fase **(b) terbit** memakai alur resmi: sign-in owner `testOwner` melalui `page.request.post('/api/auth/sign-in/email')`, `PUT /api/admin/profile` dengan `syntheticProfile`, lalu `POST /api/admin/profile/publish`. Fixture memulihkan draft dan publikasi awal setelah tes, sehingga tidak bergantung pada isi `andri_test`.
- **Matriks dua state:** `1440/768/390/320 px` × `id/en` × `light/dark` dijalankan **dua kali**, yaitu pada state kosong dan state terbit.
- **Assertion isi baris:** setiap baris kini diverifikasi menampilkan **lima item Lorem** sesuai barisnya lewat `toHaveText`, ditambah empat pemisah `·` `aria-hidden="true"` — bukan hanya label kategori.
- **Higiene tema:** `addInitScript` dipasang **sekali per `BrowserContext` baru per tema** (4 konteks: 2 state × 2 tema), tidak lagi menumpuk di dalam loop locale × theme. Tema aktif juga di-assert melalui kelas `dark` pada `documentElement` dan dibuktikan lewat nama file screenshot.
- **Screenshot dipisah per state:** `.tools/state/wave-16/stack-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- **Trailing whitespace** pada baris 3–4 laporan ini dihapus; isi laporan lain tidak diubah.
- **Timeout tes:** matriks 32 navigasi melampaui default 30 detik, sehingga tes memakai `test.setTimeout(120_000)`. Tidak ada retry atau pelemahan assertion.

## File yang diubah

- `tests/api/profile.spec.ts` — tes Section `03` deterministik untuk state kosong dan terbit, assertion lima item per baris, context per tema.
- `docs/agents/wave-16-tukang-handoff.md` — ringkasan revisi dan penghapusan trailing whitespace.

File implementasi Wave 16 lainnya tidak diubah pada revisi ini: `public-profile.tsx`, `messages/id.json`, `messages/en.json`, dan hasil kompilasi `src/paraglide/`. Schema DB, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, serta 6 file `.svg` untracked di `public/` juga tidak disentuh.

## Bukti kriteria dan temuan audit

| Kriteria/temuan                                     | Bukti yang dapat diperiksa                                                                                                                                                                                                                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [P2] Tes deterministik untuk state kosong vs terbit | `withPreservedProfileState` membungkus kedua fase; fase kosong memanggil `clearPublication()`; fase terbit sign-in `testOwner` via `page.request` (200), `PUT` profil sintetis (200), `POST publish` (200). `bun run test:api` lulus 35/35 dan fixture memverifikasi pemulihan state. |
| State kosong benar-benar teruji                     | Assertion `#contact` berjumlah 0 dan intro sintetis tidak muncul, selain seluruh assertion heading/kategori/italic/overflow; screenshot `stack-empty-*`.                                                                                                                              |
| State terbit benar-benar teruji                     | Assertion `#contact` berjumlah 1, nama dan intro sintetis muncul; screenshot `stack-published-*`.                                                                                                                                                                                     |
| [P3] Lima item Lorem per baris                      | `row.locator('dd > span > span:not([aria-hidden])')` di-assert `toHaveCount(5)` dan `toHaveText([...])` sesuai baris; separator `aria-hidden` berjumlah 4.                                                                                                                            |
| [P3] `addInitScript` tidak menumpuk                 | Satu konteks baru per tema; skrip dipasang sekali sebelum `newPage()`. Assertion kelas `dark` cocok dengan tema yang diminta.                                                                                                                                                         |
| [P3] `git diff --check`                             | Trailing whitespace baris 3–4 dihapus; gate working tree lulus (lihat tabel).                                                                                                                                                                                                         |
| Assertion lama dipertahankan                        | Kicker `03`, label kategori, judul Opsi 1, span italic, tidak ada Education, dan `scrollWidth <= innerWidth` tetap diperiksa di setiap kombinasi.                                                                                                                                     |
| Screenshot terang/gelap                             | 16 screenshot per state dengan nama yang memuat `light`/`dark`; kelas `dark` pada `documentElement` di-assert sebelum screenshot.                                                                                                                                                     |

## Pemeriksaan

| Perintah                                                     | Hasil aktual                                                                                               |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `bun run lint`                                               | LULUS · exit 0                                                                                             |
| `bun run typecheck`                                          | LULUS · exit 0                                                                                             |
| `bun run build`                                              | LULUS · exit 0                                                                                             |
| `bun run test:api` (suite penuh)                             | **LULUS 35/35** · exit 0 · 2,2 menit                                                                       |
| `bun run test:api tests/api/profile.spec.ts -g "section 03"` | LULUS 1/1 · 30,4 detik (setelah `test.setTimeout(120_000)`; tanpa retry)                                   |
| `bunx prettier --check` pada 7 file Wave 16                  | LULUS · exit 0 (7 file)                                                                                    |
| `./scripts/rtk git diff --check`                             | LULUS · exit 0                                                                                             |
| `bun run check`                                              | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked (diabaikan Git global); file Wave 16 lulus. |

`bun run check` diperiksa dan tidak mengubah konfigurasi tooling: `.claude/settings.local.json` berasal dari tooling agen, untracked, dan diabaikan oleh `/home/andriwah/.config/git/ignore`. Keputusan tentang file tersebut diserahkan kepada Andri.

## Keputusan teknis

- State diuji lewat alur produksi yang sama dengan admin (API sign-in, `PUT`, `publish`), bukan dengan menulis langsung ke DB, sehingga kontrak otorisasi dan validasi ikut teruji.
- Konteks browser dibuat per tema agar `addInitScript` tidak menumpuk; konteks render publik tidak membawa cookie owner.
- Screenshot memakai prefix state agar bukti state kosong dan terbit tidak saling menimpa dengan matriks sebelumnya.

## Screenshot

- State kosong: `.tools/state/wave-16/stack-empty-{id,en}-{light,dark}-{1440,768,390,320}.png` (16 file).
- State terbit: `.tools/state/wave-16/stack-published-{id,en}-{light,dark}-{1440,768,390,320}.png` (16 file).

## Catatan repositori selama revisi

Saat revisi berjalan, branch maju dari `fd7663b` ke `a1a4645` (`docs: hand off wave 17 section 03 typography corrections`), yang menambahkan [wave-17-handoff.md](./wave-17-handoff.md) dan catatan revisi lanjutan pada [wave-16-reaudit.md](./wave-16-reaudit.md). Commit tersebut hanya menyentuh dokumen dan sudah ada di `origin/codex/portfolio-rewrite`; tidak ada konflik dengan dua file yang direvisi di worktree ini.

Scope yang dikerjakan tetap mengikuti prompt revisi: **hanya tes dan laporan handoff**, dengan implementasi Section `03`, kicker, dan judul Wave 16 dipertahankan. Keputusan desain baru pada Wave 17 (kicker hanya `03`, judul satu tipografi tanpa serif italic) **belum dikerjakan** karena berada di wave terpisah dan memerlukan instruksi Andri. Assumption ini perlu dikonfirmasi mandor saat audit.

## Status akhir

- Hal yang masih terbuka: Wave 17 (kicker/tipografi) menunggu instruksi; di luar scope revisi ini.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite` (HEAD `a1a4645`), `M docs/agents/wave-16-tukang-handoff.md`, `M tests/api/profile.spec.ts`, plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit ulang mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di revisi Wave 16.

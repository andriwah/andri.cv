# Wave 16 Tukang Handoff — Slicing Section 03 Tech Stack

Tanggal: 7 Desember 2026  
Branch: `codex/portfolio-rewrite`  
Baseline: `e57f955`

## Ringkasan perubahan

Mengganti Section `03` pada beranda publik ([public-profile.tsx](../../src/modules/profile/components/public-profile.tsx)) dari `.editorial-facts` (Pendidikan + chip Current stack) menjadi `TechStackSection` (`<section id="stack" aria-labelledby="stack-title">`) sesuai [wave-16-handoff.md](./wave-16-handoff.md):

1. **Pendidikan dikeluarkan dari beranda publik**, dan Section `04` tetap `ProfileContact` (`#contact`).
2. **`TechStackSection` dirender di `PublicHome` pada kondisi kosong (`profile === null`), terbit, maupun `isPreview`** agar langsung tampil di beranda lokal.
3. **Tipografi & token tema dari [src/styles.css](../../src/styles.css)** tanpa menambah selector CSS komponen baru:
   - Kicker: `03 · KAPABILITAS TEKNIS` (`id`) / `03 · TECHNICAL STACK` (`en`).
   - Judul `h2#stack-title` (Opsi 1): `Fondasi yang` _`saya andalkan.`_ (`id`) / `Crafted with` _`the right tools.`_ (`en`), dengan frasa pembuka memakai `font-editorial-heavy leading-editorial-display tracking-editorial-about` dan frasa penutup memakai `font-editorial-serif font-normal italic`.
   - Daftar semantik (`<dl>`) 4 baris dipisahkan `border-editorial-rule`: `Frontend`, `Backend`, `Arsitektur & Kualitas` / `Architecture & Quality`, dan `Infra & Tools`. Kolom kiri label uppercase kecil, kolom kanan 5 frasa _Lorem ipsum_ pendek dipisahkan `·` (`aria-hidden="true"`). Grid 2 kolom di desktop/tablet (`min-[761px]`) dan menumpuk rapi di mobile (`max-[760px]`) tanpa horizontal overflow hingga `320px`.
4. **Lokalisasi Paraglide** ditambahkan ke [messages/id.json](../../messages/id.json) dan [messages/en.json](../../messages/en.json) lalu dikompilasi melalui `bun run typecheck`.
5. **Tes Playwright** di [tests/api/profile.spec.ts](../../tests/api/profile.spec.ts) diperbarui untuk menghapus ekspektasi Education di Home publik dan menambahkan pengujian `section 03 tech stack renders in empty and published states without overflow across viewports and themes` pada `1440`, `768`, `390`, dan `320` px untuk `id`/`en` dan `light`/`dark`.

## File yang diubah

- `src/modules/profile/components/public-profile.tsx` — komponen `TechStackSection` dan pembaruan `PublicHome`.
- `messages/id.json` — key `stack_*` Bahasa Indonesia.
- `messages/en.json` — key `stack_*` Bahasa Inggris.
- `src/paraglide/messages/*` — hasil kompilasi otomatis `paraglide-js compile`.
- `tests/api/profile.spec.ts` — penyesuaian assertion Home dan penambahan tes Section `03` + screenshot matriks.

Schema DB, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, dan 6 file `.svg` untracked di `public/` tidak disentuh.

## Bukti pemeriksaan

| Pemeriksaan                      | Hasil                     |
| -------------------------------- | ------------------------- |
| `bun run check`                  | Lulus (exit 0)            |
| `bun run lint`                   | Lulus (exit 0, 0 errors)  |
| `bun run typecheck`              | Lulus (exit 0)            |
| `bun run build`                  | Lulus (exit 0)            |
| `bun run test:api`               | **Lulus: 35/35** (exit 0) |
| `./scripts/rtk git diff --check` | Lulus (exit 0)            |

## Screenshot browser (`.tools/state/wave-16/`)

Seluruh 16 tangkapan layar (`stack-{id,en}-{light,dark}-{1440,768,390,320}.png`) dihasilkan oleh Playwright pada `.tools/state/wave-16/` dengan `scrollWidth <= innerWidth` terverifikasi di setiap kombinasi.

## Status Git

Siap untuk audit mandor. Tidak ada commit, push, atau deploy yang dilakukan.

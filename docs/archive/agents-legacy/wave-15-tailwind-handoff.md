# Wave 15 — konsistensi Tailwind untuk styling komponen

Status: **rencana antrean**, 6 Desember 2026. **Dependensi:** Wave 14 harus lulus audit dan di-commit mandor lebih dahulu. Branch tetap `codex/portfolio-rewrite`; tukang memeriksa HEAD dan diff aktual sebelum eksekusi. Tujuan wave ini ialah memindahkan styling milik komponen dari `src/styles.css` ke komponen terkait memakai Tailwind, tanpa mengubah desain, konten, atau perilaku.

## Temuan dan keputusan

Tailwind dan shadcn sudah terpasang dan dipakai. Styling Projects Home yang baru sudah menggunakan utility Tailwind; sisa CSS global sebagian besar berasal dari halaman/fitur lama. `src/styles.css` memuat sekitar 720 baris, termasuk token dan aturan dasar yang memang berguna serta selector komponen yang membebani satu stylesheet global. Karena CSS global dan utility dapat saling menimpa, migrasi harus berbasis inventaris pemakai dan bukti visual, bukan penghapusan massal.

| Area CSS saat audit                                                                                                                                                | Tujuan migrasi                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `.project-index`, `.project-card-copy`, `.public-article`, `.project-prose`                                                                                        | Halaman daftar/detail proyek dan konten rich text terkait.         |
| `.journal-index`, `.journal-empty`                                                                                                                                 | Komponen halaman jurnal.                                           |
| `.editorial-wordmark`, `.editorial-header`, `.language-switch`, `.skip-link`, `.editorial-footer`                                                                  | Komponen shell/navigasi publik.                                    |
| `.editorial-map`, `.editorial-home-images`, `.editorial-hero`, `.editorial-role`, `.editorial-intro`, `.editorial-about`, `.editorial-facts`, `.editorial-contact` | Komponen Home terkait.                                             |
| `.translation-*`, `.editor-*`, `.admin-*`, `.profile-*`, `.preview-banner`, `.field-error*`                                                                        | Komponen form/editor/admin/preview yang memakai selector tersebut. |

Selector di tabel adalah titik awal; tukang wajib `rg` semua pemakai dan mendata selector yatim sebelum mengubahnya. Jangan memindahkan token atau CSS global hanya agar jumlah baris berkurang.

## Aturan implementasi

1. `src/styles.css` tetap menjadi tempat impor Tailwind/shadcn, `@font-face`, `@custom-variant`, token `:root` dan `.dark`, `@theme`, reset/base lintas halaman, dan reduced motion global. Periksa dua aturan `body` yang ada; tetapkan satu sumber warna/latar yang konsisten dengan tema editorial dan shadcn, lalu buktikan light/dark tidak berubah. Satu deklarasi khusus dapat tetap di CSS bila tidak praktis sebagai utility dan ada alasan tertulis.
2. Pindahkan layout, spacing, tipografi, warna berbasis token, responsive, hover/focus, disabled, dan state lokal ke `className` Tailwind di komponen pemilik. Pakai token `@theme` yang sudah ada; jangan mengganti semuanya dengan warna/angka arbitrer. Varian `dark:`, `aria-*`, `data-*`, `focus-visible:`, dan `max-[...]` boleh dipakai sesuai kebutuhan. Untuk rich text/editor yang menghasilkan markup tanpa `className` langsung, boleh pertahankan CSS scoped atau gunakan `@apply`/variant wrapper bila lebih jelas; catat alasannya.
3. Migrasi bertahap: (a) shell publik dan Home selain Projects, (b) daftar/detail proyek dan jurnal, (c) form/admin/editor/preview. Untuk tiap kelompok, petakan selector → komponen, pindahkan aturan, hapus selector lama yang tak terpakai, lalu bandingkan hasil browser sebelum lanjut. Jangan mencampur perubahan logika bisnis, schema/database, copy, CMS, atau animasi.
4. Hindari class panjang berulang. Bila pola identik dipakai beberapa komponen, gunakan komponen UI atau fungsi varian yang sudah tersedia; jangan membuat helper abstrak untuk satu pemakaian. Ikuti standar functional programming, named arrow function `const fn = () => {}`, tipe konkret tanpa `any` manual, dan `try/catch` pada boundary yang relevan.

## Kriteria penerimaan dan bukti

- Tidak ada selector komponen yang masih hidup di `styles.css` kecuali pengecualian yang didata beserta alasan dan pemakainya. Tidak ada selector yatim, duplikasi aturan dasar, atau konflik tema. `styles.css` tetap valid untuk fondasi global.
- Tangkapan layar sebelum/sesudah pada Home, daftar/detail proyek, jurnal, login/admin, form editor/preview dalam ID/EN, light/dark, lebar 1440, 768, 390, dan 320 px yang relevan. Periksa navigasi burger, logo, map, form state, link/focus, caption Projects, overflow, serta reduced motion. Selisih visual yang disengaja harus dijelaskan; default-nya tidak ada perubahan visual.
- Jalankan `bun run check`, `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, dan `./scripts/rtk git diff --check`. Tambah tes hanya bila ada perilaku atau risiko regresi yang tidak tertangkap; screenshot browser menjadi bukti untuk perubahan styling.
- Buat `docs/agents/wave-15-tukang-handoff.md` dengan inventaris sebelum/sesudah, alasan setiap CSS yang tetap, tautan screenshot lokal, hasil gate aktual, risiko, dan status Git. Tukang berhenti untuk audit mandor; jangan commit/push/deploy.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 15 HANYA setelah Wave 14 lulus dan sudah di-commit mandor. Di branch codex/portfolio-rewrite, baca AGENTS.md, skill coder-tukang dan design-taste-frontend, docs/agents/coding-standards.md, docs/agents/wave-15-tailwind-handoff.md, serta audit Wave 14 final. Periksa HEAD/status/diff dan buat inventaris semua selector komponen di src/styles.css beserta pemakainya.

Migrasikan CSS komponen ke class Tailwind pada komponen terkait secara bertahap: shell/Home, proyek/jurnal, kemudian admin/editor/preview. Pertahankan desain, perilaku, responsivitas, ID/EN, light/dark, aksesibilitas, dan CMS. Hapus selector lama hanya setelah seluruh pemakai dipindah. Pertahankan CSS global yang memang perlu: import, font-face, token tema, @theme, reset/base, reduced motion; catat pengecualian khusus seperti rich text/editor beserta alasan. Periksa konflik dua aturan body dan konsistenkan sumber warna/latar tanpa regresi. Gunakan token Tailwind, jangan sekadar memindah angka arbitrer. Jangan ubah fitur/data/konten/animasi.

Bandingkan screenshot sebelum/sesudah seluruh area utama pada 1440/768/390/320 px, ID/EN, light/dark; periksa form state, navigasi, fokus keyboard, overflow dan reduced motion. Jalankan bun run check, bun run lint, bun run typecheck, bun run build, bun run test:api PENUH, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-15-tukang-handoff.md dengan inventaris, pengecualian CSS, bukti screenshot, hasil gate, dan status Git. Jangan commit, push, atau deploy; serahkan ke mandor untuk audit.
```

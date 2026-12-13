# Audit Wave 17 — Kicker dan tipografi judul Section 03

Tanggal: 7 Desember 2026. Baseline `e3f0d09`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti visual

- **Kicker:** `TechStackSection` sekarang hanya menampilkan `03` melalui `data-testid="stack-kicker"` dengan `tabular-nums` dan warna aksen. Label `TECHNICAL STACK` / `KAPABILITAS TEKNIS`, titik pemisah, `uppercase`, `tracking-wider`, dan `flex` sudah dihapus. Berlaku pada ID/EN, profil kosong, terbit, dan preview.
- **Judul:** `h2#stack-title` merender satu pesan utuh `Fondasi yang saya andalkan.` / `Crafted with the right tools.` tanpa `<span>`, tanpa serif italic. Frasa penutup memakai `font-editorial-heavy` yang sama dengan frasa pembuka; `leading-editorial-display`, `tracking-editorial-about`, `wrap-anywhere`, dan skala responsif tetap.
- **Pesan:** `stack_kicker_label`, `stack_title_lead`, dan `stack_title_accent` dihapus; `stack_title` ditambahkan di kedua bahasa. Tidak ada referensi key lama di `src/`, `tests/`, atau `messages/`; `src/paraglide/` hanya hasil kompilasi generated. Paritas pesan ID/EN **230/230**.
- **Screenshot:** 32 file baru di `.tools/state/wave-17/` (dua state × ID/EN × light/dark × 1440/768/390/320). Diperiksa langsung: `stack-empty-id-light-1440.png` (kicker `03`, judul satu tipografi, tanpa `#contact`) dan `stack-published-en-dark-390.png` (kicker `03`, Contact `04` tampil).
- **Batas scope:** diff hanya `public-profile.tsx`, `messages/{id,en}.json`, `tests/api/profile.spec.ts`, dan handoff Wave 17. Tidak ada perubahan schema, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, Section lain, maupun enam file `.svg` untracked di `public/`.

## Standards dan gate

- Kode mengikuti standar: named arrow function tidak berubah, tipe konkret, tidak ada `any` manual, tidak ada side effect atau logika baru. Assertion tes memakai teks persis, jumlah elemen, dan CSS komputasi (`font-style: normal`, `font-weight: 850`) sehingga regresi tipografi tertangkap.
- Tes deterministik dua state dari revisi Wave 16 tetap utuh: `withPreservedProfileState`, `clearPublication()`, sign-in owner → `PUT` → `POST publish`, fixture memulihkan state. Matriks 32 kombinasi, lima item dan empat pemisah per baris, tanpa Education, tanpa overflow.
- Mandor menjalankan ulang seluruh gate:

| Perintah                                 | Hasil aktual                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                           | Lulus, exit 0                                                                   |
| `bun run typecheck`                      | Lulus, exit 0                                                                   |
| `bun run build`                          | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)         | **Lulus 35/35**, exit 0 (2,1 menit)                                             |
| `bunx prettier --check` file yang diubah | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`         | Lulus, exit 0                                                                   |
| `bun run check`                          | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 17 lulus. |

`bun run check` tidak mencerminkan masalah wave: file `.claude/settings.local.json` berasal dari hook tooling lokal, untracked, dan diabaikan Git global. Tidak ada konfigurasi repo yang diubah untuk menutupinya.

## Keputusan

Wave 17 **LULUS**. Tidak ada temuan aktif. Mandor dapat men-stage source, messages, tes, handoff, dan audit Wave 17 lalu membuat commit lokal; enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

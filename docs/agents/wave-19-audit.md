# Audit Wave 19 — Slicing Section 04 Experience

Tanggal: 7 Desember 2026. Baseline `28ab32c`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec dan bukti visual

- **Section `04` Experience** tampil di Home setelah Tech Stack dan sebelum Contact, pada state profil kosong, terbit, dan preview. Urutan Home kini `03` Tech Stack → `04` Experience → `05` Contact.
- **Kicker** hanya `04` lewat `data-testid="experience-kicker"`; tidak ada `EXPERIENCE`, `PENGALAMAN`, titik pemisah, atau label lain.
- **Judul** `h2#experience-title` memakai satu pesan `experience_title`: `Jejak kerja.` (ID) / `A record of the work.` (EN), satu tipografi `font-editorial-heavy` tanpa `<span>` atau serif italic. Assertion CSS memastikan `font-style: normal` dan `font-weight: 850`.
- **Tiga baris placeholder** memakai `<ol>`/`<li>`, tanggal di kolom kiri pada desktop dan menumpuk di mobile, peran/perusahaan memakai `h3`, deskripsi dua baris Lorem. Tidak ada nama klien/perusahaan nyata atau data dari gambar referensi.
- **Contact** kini bernomor `05`; perilaku, tautan, dan kondisi tampil Contact tidak berubah.
- **Batas scope:** diff hanya komponen Experience baru, `public-profile.tsx`, `public-profile-contact.tsx`, dua file pesan, tes, dan handoff. Tidak ada perubahan schema, migrasi, API, form admin, CSS, Section lain, maupun enam SVG untracked.

## Standards dan gate

- Komponen memakai named arrow function, tipe konkret `ExperienceRow`, tanpa `any` manual, dan data placeholder dipisah dari markup. Semantik `section`/`h2`/`h3`/`ol`/`li` terjaga; tidak ada `dangerouslySetInnerHTML` atau side effect baru.
- Matriks tes diperluas ke Section `04` pada dua state dan 32 kombinasi viewport/bahasa/tema, sambil mempertahankan seluruh assertion Tech Stack, Contact, overflow, tanpa Education, dan pemulihan state. Preview admin juga memeriksa `#experience` dan kicker `04`.
- Mandor menjalankan ulang seluruh gate:

| Perintah                                 | Hasil aktual                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                           | Lulus, exit 0                                                                   |
| `bun run typecheck`                      | Lulus, exit 0                                                                   |
| `bun run build`                          | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)         | **Lulus 35/35**, exit 0 (2,4 menit)                                             |
| `bunx prettier --check` file yang diubah | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`         | Lulus, exit 0                                                                   |
| `bun run check`                          | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 19 lulus. |

- Screenshot lengkap: **32 `stack-*` + 32 `experience-*`** di `.tools/state/wave-19/`. Diperiksa langsung: `experience-empty-id-light-1440.png` (dua kolom desktop, tiga baris) dan `experience-published-en-dark-390.png` (satu kolom mobile, tiga baris). Paritas pesan ID/EN **231/231**.

`bun run check` tidak mencerminkan masalah wave: `.claude/settings.local.json` berasal dari hook tooling lokal, untracked, dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan

Wave 19 **LULUS**. Tidak ada temuan aktif. Mandor dapat men-stage komponen Experience, perubahan Home/Contact/messages/tes, handoff, dan audit Wave 19 lalu membuat commit lokal; enam SVG sumber Andri tetap untracked. Tidak ada push atau deployment.

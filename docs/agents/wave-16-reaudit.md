# Audit ulang Wave 16 — Slicing Section 03 Tech Stack

Tanggal: 7 Desember 2026, 20:40 WIB. Baseline commit `836be91`, branch `codex/portfolio-rewrite`. **Status: BELUM LULUS** untuk determinisme bukti tes dan gate `git diff --check`; perilaku aplikasi yang diperiksa mandor lulus.

Audit pertama tercatat di [wave-16-audit.md](./wave-16-audit.md). Re-audit ini memeriksa ulang diff, kode, tes, tangkapan layar, dan gate secara independen, termasuk menjalankan tes pada state profil kosong dan state profil terbit.

## Spec — hasil yang diverifikasi

- Diff `e57f955..836be91` hanya menyentuh 7 file yang diharapkan: `public-profile.tsx`, `messages/{id,en}.json`, `tests/api/profile.spec.ts`, serta tiga dokumen Wave 16. Tidak ada perubahan schema Drizzle, migrasi, API/schema profil, form `/admin/profile`, maupun `src/styles.css`.
- `TechStackSection` dirender tanpa syarat di `PublicHome` (di luar blok `profile &&`), sehingga tetap tampil saat profil kosong, terbit, dan `isPreview`. Education tidak lagi dirender di Home; Section `04` tetap `ProfileContact`.
- Semantik dan aksesibilitas sesuai handoff: `section#stack[aria-labelledby="stack-title"]`, `h2#stack-title`, `dl` dengan empat baris kategori, pemisah `·` bertanda `aria-hidden`, judul memakai pasangan sans tebal + serif italic, dan tidak ada overflow horizontal.
- Pesan Paraglide seimbang: `messages/id.json` dan `messages/en.json` sama-sama 232 key; tidak ada key yatim.
- Enam aset sumber Andri di `public/` tetap untracked dan tidak berubah. `git status --short --branch` hanya menampilkan keenam file tersebut dan status `ahead 1`.

### Verifikasi state kosong dan terbit

- Tangkapan layar bawaan handoff (`1440/768/390/320 px`, `id/en`, `light/dark`) diperiksa langsung; tata letak dua kolom desktop, penumpukan mobile, kontras, dan lebar `320 px` rapi tanpa horizontal overflow.
- Saat tes dijalankan, `andri_test` berisi publikasi sisa tes SEO (`Synthetic SEO a0af604e01`). Saya mencadangkan baris `profile_publications`, menghapusnya, menjalankan tes Section 03, lalu memulihkan baris tersebut persis (nama dan `updated_at` sama).
- Tes Section 03 lulus **1/1** pada state publikasi kosong dan **1/1** pada state publikasi terbit. Tangkapan layar state kosong memperlihatkan Section `03` tampil tanpa `#contact`, membuktikan perilaku yang diminta.

## Standards dan gate aktual

| Perintah                                                     | Hasil aktual                                                                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `bun run lint`                                               | Lulus, exit 0                                                                                                                  |
| `bun run typecheck`                                          | Lulus, exit 0                                                                                                                  |
| `bun run build`                                              | Lulus, exit 0                                                                                                                  |
| `bun run test:api` (suite penuh)                             | **Lulus 35/35**, exit 0 (1,8 menit)                                                                                            |
| `bun run test:api tests/api/profile.spec.ts -g "section 03"` | Lulus 1/1 pada state terbit dan 1/1 pada state kosong                                                                          |
| `bunx prettier --check` pada 7 file Wave 16                  | Lulus, exit 0                                                                                                                  |
| `git diff --check e57f955 836be91`                           | **GAGAL**, exit 2 — trailing whitespace di `docs/agents/wave-16-tukang-handoff.md` baris 3–4                                   |
| `bun run check`                                              | GAGAL, exit 1 — hanya karena `.claude/settings.local.json` yang untracked dan diabaikan Git global; seluruh file Wave 16 lulus |

Tidak ada `any` manual, secret, atau perubahan di luar scope pada diff. Perilaku SSR/hidrasi yang terlihat di log Playwright hanya peringatan atribut `bis_*` yang disuntik lingkungan browser, bukan kegagalan tes.

## Temuan

### [P2] Tes baru tidak deterministik untuk state kosong vs terbit

[tests/api/profile.spec.ts:485](../../tests/api/profile.spec.ts) berjudul “renders in empty and published states”, tetapi badan tes tidak menetapkan state: tidak dibungkus `withPreservedProfileState` dan tidak memanggil `clearPublication()`. State bergantung pada isi `andri_test`; saat suite penuh dijalankan, state yang teruji adalah profil terbit sisa tes SEO. Bukti state kosong baru saya peroleh dengan mengubah state DB secara manual, bukan dari tes. Akibatnya, satu kali `bun run test:api` tidak menjamin kedua state diuji, padahal handoff Wave 16 meminta assertion “sebelum dan sesudah profil terbit”. Tes pertama di file yang sama memang menerbitkan profil, tetapi tidak memeriksa kategori/overflow pada state terbit.

**Perbaikan yang diminta:** jadikan tes deterministik — bungkus dengan `withPreservedProfileState`, jalankan matriks dua state (kosong via `clearPublication()`, terbit via alur owner PUT + publish), lalu biarkan fixture memulihkan state.

### [P3] Gate `git diff --check` gagal pada dokumen yang di-commit

`docs/agents/wave-16-tukang-handoff.md` baris 3–4 memiliki dua spasi trailing. Ini membuat gate wajib gagal walau kode aplikasi bersih. Hapus trailing whitespace tersebut.

### [P3] Assertion item Lorem dan higiene tes

- Handoff meminta isi Lorem ipsum tiap baris diverifikasi; tes hanya memeriksa empat label kategori. Tambahkan assertion lima item per baris.
- `page.addInitScript` dipanggil di dalam loop `locale × theme`, sehingga skrip menumpuk hingga 16 kali. Tes tetap lulus, tetapi rapuh dan lambat. Gunakan context/page baru per tema atau set skrip sekali per tema.

### [P3] Catatan lingkungan — `bun run check`

`bun run check` lokal gagal karena `.claude/settings.local.json` milik tooling agen. File itu untracked dan diabaikan Git global, jadi tidak akan ada di clone/CI. Tidak perlu mengubah konfigurasi repo pada revisi ini; cukup catat hasil gate aktual dan verifikasi formatting file Wave 16 secara terpisah.

## Keputusan

**BELUM LULUS.** Implementasi visual dan perilaku Section `03` sesuai spec, dan kedua state terbukti berjalan saat diperiksa langsung. Namun acceptance criterion handoff untuk assertion “kondisi sebelum dan sesudah profil terbit” belum dipenuhi oleh tes yang deterministik, dan gate `git diff --check` gagal pada dokumen yang di-commit. Revisi harus diserahkan sebagai commit lanjutan; jangan meng-amend atau menulis ulang `836be91`. Tidak ada push atau deployment.

## Tindak lanjut revisi — 7 Desember 2026, 21:05 WIB

Status: **LULUS** untuk revisi tes dan dokumen. Implementasi Section `03` tidak berubah; diff worktree hanya `tests/api/profile.spec.ts` dan `docs/agents/wave-16-tukang-handoff.md`.

### Temuan yang ditutup

1. **[P2] Tes deterministik dua state — ditutup.** Tes kini dibungkus `withPreservedProfileState`; fase kosong memanggil `clearPublication()`, fase terbit memakai sign-in owner, `PUT` profil sintetis, lalu `POST publish` melalui alur API resmi. Matriks `1440/768/390/320 px` × `id/en` × `light/dark` dijalankan pada kedua state dan fixture memulihkan state semula.
2. **[P3] Assertion isi baris — ditutup.** Setiap baris memverifikasi lima item Lorem dan empat pemisah `aria-hidden`.
3. **[P3] Higiene tema — ditutup.** `addInitScript` dipasang sekali per `BrowserContext` baru per tema; kelas `dark` di-assert sebelum screenshot.
4. **[P3] Trailing whitespace — ditutup.** Baris 3–4 handoff sudah dibersihkan; `git diff --check` lulus.

### Gate aktual mandor

| Perintah                                 | Hasil aktual                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| `bun run lint`                           | Lulus, exit 0                                                                  |
| `bun run typecheck`                      | Lulus, exit 0                                                                  |
| `bun run build`                          | Lulus, exit 0                                                                  |
| `bun run test:api` (suite penuh)         | **Lulus 35/35**, exit 0 (2,3 menit)                                            |
| `bunx prettier --check` pada file revisi | Lulus, exit 0                                                                  |
| `./scripts/rtk git diff --check`         | Lulus, exit 0                                                                  |
| `bun run check`                          | Gagal hanya karena `.claude/settings.local.json` untracked; file revisi lulus. |

`src/` dan `messages/` tidak berubah (diff kosong). Tiga puluh dua screenshot baru (`stack-empty-*` dan `stack-published-*`) tersedia; state kosong 320 px dark dan state terbit 1440 px light diperiksa langsung. Enam SVG sumber Andri tetap untracked.

### Keputusan

Revisi **LULUS**. Mandor dapat meng-commit tes dan handoff revisi. Wave 17 (kicker hanya `03` dan judul satu tipografi) tetap menjadi wave berikutnya; perubahan desain tersebut belum diterapkan.

## Revisi lanjutan

Keputusan desain Andri 7 Desember 2026 (kicker hanya `03` dan judul dengan satu tipografi) digabungkan dengan penutupan temuan di atas melalui [handoff Wave 17](./wave-17-handoff.md). Prompt di bawah adalah prompt revisi lama; gunakan prompt Wave 17 dengan baseline commit terbaru.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi audit ulang Wave 16 pada branch codex/portfolio-rewrite (baseline commit 836be91). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/coding-standards.md, docs/agents/wave-16-handoff.md, docs/agents/wave-16-audit.md, dan docs/agents/wave-16-reaudit.md. Pertahankan implementasi Section 03 yang sudah sesuai; revisi hanya pada tes dan dokumen handoff.

1. Buat tes "section 03 tech stack ..." deterministik untuk dua state. Bungkus dengan withPreservedProfileState (fixture sudah ada) dan jalankan matriks 1440/768/390/320 px × id/en × light/dark dua kali: (a) state kosong dengan clearPublication(); (b) state terbit dengan login owner (testOwner) melalui page.request, PUT profil sintetis, lalu POST publish — atau helper setara yang memakai alur admin/API resmi. Fixture harus mengembalikan draft/publikasi semula setelah tes. Pertahankan seluruh assertion heading, kategori, italic, dan overflow yang sudah ada; jangan melemahkan assertion, menambah retry, atau bergantung pada isi andri_test.
2. Tambahkan assertion bahwa setiap baris menampilkan lima item Lorem ipsum sesuai barisnya, bukan hanya label kategori.
3. Hindari menumpuk page.addInitScript di dalam loop locale × theme. Pakai context/page baru per tema atau set skrip sekali per tema; tetap buktikan light/dark lewat screenshot.
4. Hapus trailing whitespace pada docs/agents/wave-16-tukang-handoff.md baris 3–4 agar git diff --check lulus. Jangan mengubah isi laporan lain.
5. Jalankan ulang: bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada tujuh file Wave 16, dan ./scripts/rtk git diff --check. Catat bahwa bun run check lokal gagal hanya karena .claude/settings.local.json yang untracked; jangan mengubah konfigurasi tooling tersebut tanpa keputusan Andri.
6. Perbarui docs/agents/wave-16-tukang-handoff.md dengan ringkasan revisi, bukti kedua state, hasil gate aktual, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit ulang mandor.
```

# Wave 17 Tukang Handoff — Kicker dan tipografi judul Section 03

Tanggal: 7 Desember 2026 · Branch: `codex/portfolio-rewrite`
Mandat sumber: [wave-17-handoff.md](./wave-17-handoff.md) · Audit terkait: [wave-16-reaudit.md](./wave-16-reaudit.md) (P2/P3 sudah ditutup di `e3f0d09`)

## Cakupan

- Kicker Section `03` disederhanakan menjadi hanya nomor `03` dengan varian aksen dan `tabular-nums`; label `TECHNICAL STACK` / `KAPABILITAS TEKNIS` dan titik pemisah dihapus pada kedua bahasa.
- Judul `#stack-title` dirender sebagai satu pesan utuh tanpa `<span>`; frasa penutup tidak lagi memakai serif italic dan memakai bobot `font-editorial-heavy` yang sama.
- Pesan Paraglide diperbarui: tiga key lama dihapus, satu key `stack_title` ditambahkan.
- Tes Section `03` disesuaikan untuk kicker dan judul baru, sambil mempertahankan tes deterministik dua state, matriks viewport/bahasa/tema, lima item per baris, empat pemisah, tanpa overflow, dan tanpa Education.
- Screenshot Wave 17 disimpan di `.tools/state/wave-17/`.
- Di luar cakupan yang tetap ditunda: schema DB, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, Section lain, motion, CMS Tech Stack, dan enam file `.svg` untracked.
- Penyimpangan dari rencana: tidak ada.

## Perubahan

| File                                                | Perubahan dan alasan                                                                                                                                                                         |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/profile/components/public-profile.tsx` | Kicker hanya `03` dengan `data-testid="stack-kicker"`; kelas `uppercase`/`tracking-wider` dan label dihapus. Judul memakai `m.stack_title` tanpa span atau serif italic.                     |
| `messages/id.json`                                  | Hapus `stack_kicker_label`, `stack_title_lead`, `stack_title_accent`; tambah `stack_title`: `Fondasi yang saya andalkan.`                                                                    |
| `messages/en.json`                                  | Hapus tiga key yang sama; tambah `stack_title`: `Crafted with the right tools.`                                                                                                              |
| `tests/api/profile.spec.ts`                         | `assertStackSection` memeriksa kicker tepat `03`, tidak memuat label lama, judul teks persis, nol `<span>`, dan `font-style: normal` + `font-weight: 850`. Screenshot dipindah ke `wave-17`. |
| `docs/agents/wave-17-tukang-handoff.md`             | Laporan serah terima ini.                                                                                                                                                                    |

`src/paraglide/` dikompilasi ulang oleh `bun run typecheck` tetapi direktori tersebut generated dan diabaikan Git; tidak ada edit manual.

## Bukti kriteria

| Kriteria                              | Bukti yang dapat diperiksa                                                                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kicker hanya `03` di ID/EN            | `getByTestId('stack-kicker')` di-assert `toHaveText('03')` dan `not.toContainText(/KAPABILITAS TEKNIS\|TECHNICAL STACK/)` pada kedua state, 32 kombinasi.      |
| Tidak ada titik tengah pada kicker    | `toHaveText('03')` menuntut teks persis, sehingga `·` tidak mungkin tersisa.                                                                                   |
| Judul satu tipografi, copy tetap      | `#stack-title` di-assert `toHaveText` persis `Fondasi yang saya andalkan.` / `Crafted with the right tools.`                                                   |
| Tidak ada span/italic                 | `#stack-title span` berjumlah 0; `font-style` komputasi `normal`; tidak ada turunan elemen.                                                                    |
| Tipografi tebal yang sama             | `font-weight` komputasi `850` pada `#stack-title`.                                                                                                             |
| Tes deterministik dua state tetap     | `withPreservedProfileState` + `clearPublication()` untuk state kosong; sign-in owner, `PUT`, lalu `POST publish` untuk state terbit; fixture memulihkan state. |
| Lima item dan empat pemisah per baris | `toHaveCount(5)` + `toHaveText([...])` per baris; `[aria-hidden="true"]` berjumlah 4.                                                                          |
| Matriks dan state                     | `1440/768/390/320` × `id/en` × `light/dark` pada kedua state; `#contact` 0 saat kosong dan 1 saat terbit; intro sintetis absen/tampil sesuai state.            |
| Tanpa overflow dan tanpa Education    | `scrollWidth <= innerWidth` dan `main` tidak memuat `Example University` di setiap kombinasi.                                                                  |
| Screenshot terang/gelap               | 32 file di `.tools/state/wave-17/`; kelas `dark` di-assert sebelum screenshot.                                                                                 |

## Pemeriksaan

| Perintah                                                     | Hasil aktual                                                                  |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `bun run lint`                                               | LULUS · exit 0                                                                |
| `bun run typecheck`                                          | LULUS · exit 0 (Paraglide dikompilasi ulang)                                  |
| `bun run build`                                              | LULUS · exit 0                                                                |
| `bun run test:api` (suite penuh)                             | **LULUS 35/35** · exit 0 · 2,3 menit                                          |
| `bun run test:api tests/api/profile.spec.ts -g "section 03"` | LULUS 1/1 · 31,7 detik (40,7 detik termasuk startup)                          |
| `bunx prettier --check` pada file yang diubah                | LULUS · exit 0 (5 file)                                                       |
| `./scripts/rtk git diff --check`                             | LULUS · exit 0                                                                |
| `bun run check`                                              | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore. |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file itu untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Keputusan teknis

- Kicker mempertahankan token tipografi label dan warna aksen, tetapi menghapus `flex`, `gap`, `uppercase`, dan `tracking-wider` karena hanya berisi nomor.
- Judul memakai satu key pesan utuh agar markup tidak memiliki span atau gaya inline; `font-editorial-heavy`, `leading-editorial-display`, `tracking-editorial-about`, `wrap-anywhere`, dan skala responsif tetap.
- Assertion memakai teks persis dan CSS komputasi, bukan hanya `toContainText`, agar regresi tipografi tertangkap.
- Screenshot memakai prefix state dan folder Wave 17 agar tidak menimpa bukti Wave 16.

## Screenshot

- `.tools/state/wave-17/stack-empty-{id,en}-{light,dark}-{1440,768,390,320}.png` (16 file).
- `.tools/state/wave-17/stack-published-{id,en}-{light,dark}-{1440,768,390,320}.png` (16 file).
- Diperiksa langsung: `stack-empty-id-light-1440.png` (kicker `03`, judul tanpa italic, tanpa Contact) dan `stack-published-en-dark-390.png` (kicker `03`, judul tanpa italic, Contact `04` tampil).

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 17.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite`; `M messages/en.json`, `M messages/id.json`, `M src/modules/profile/components/public-profile.tsx`, `M tests/api/profile.spec.ts`, `?? docs/agents/wave-17-tukang-handoff.md`, plus 6 file `.svg` untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 17.

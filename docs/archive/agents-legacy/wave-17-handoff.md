# Wave 17 — Kicker dan tipografi judul Section 03

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline commit `e3f0d09` (revisi tes Wave 16 sudah lulus audit dan di-commit). Wave ini menerapkan keputusan desain terbaru Andri di atas tes yang sudah deterministik.

## Keputusan Andri — 7 Desember 2026

1. **Kicker Section `03` tanpa kata-kata.** Hapus label `TECHNICAL STACK` dan `KAPABILITAS TEKNIS` beserta titik pemisah. Kicker hanya menampilkan nomor `03` pada kedua bahasa. Berlaku juga saat profil kosong, terbit, dan preview.
2. **Judul Section `03` memakai satu tipografi yang sama.** Frasa penutup `the right tools.` / `saya andalkan.` tidak lagi memakai serif italic; seluruh judul memakai tipografi tebal sans yang sama dengan `Crafted with` / `Fondasi yang`. Tidak ada span atau gaya berbeda di dalam judul.
3. **Copy judul tetap:**
   - `id`: `Fondasi yang saya andalkan.`
   - `en`: `Crafted with the right tools.`

Keputusan ini menggantikan bagian kicker dan tipografi judul pada [handoff Wave 16](./wave-16-handoff.md). Keputusan lain Wave 16 (empat kategori, isi Lorem sementara, dua kolom desktop, penumpukan mobile, tanpa perubahan CMS/schema) tetap berlaku.

## Hubungan dengan re-audit Wave 16

[Re-audit Wave 16](./wave-16-reaudit.md) sempat **BELUM LULUS** karena tes Section `03` tidak deterministik, trailing whitespace, dan assertion item yang belum lengkap. Revisi tes sudah lulus audit dan di-commit sebagai `e3f0d09`. Wave 17 **melanjutkan** hasil revisi tersebut:

- Pertahankan helper `assertStackSection`, `stackRows`, state kosong/terbit melalui `withPreservedProfileState`, context baru per tema, dan screenshot per state.
- Sesuaikan hanya assertion kicker dan judul dengan keputusan desain baru.
- Temuan P2/P3 re-audit Wave 16 sudah ditutup; tidak perlu mengulang pekerjaan tersebut.

## Scope dan batas pekerjaan

### Yang dikerjakan

1. **`src/modules/profile/components/public-profile.tsx`**
   - Kicker: hanya `<div data-testid="stack-kicker">03</div>` (atau elemen setara) dengan warna aksen dan `tabular-nums` yang sudah ada. Hapus titik `·`, label bahasa, dan kelas `uppercase`/`tracking-wider` yang tidak lagi diperlukan.
   - Judul `h2#stack-title`: render satu pesan utuh tanpa `<span>`; pertahankan `font-editorial-heavy`, `leading-editorial-display`, `tracking-editorial-about`, `wrap-anywhere`, dan skala responsif yang ada. Hapus `font-editorial-serif font-normal italic`.
2. **`messages/id.json` dan `messages/en.json`**
   - Hapus `stack_kicker_label`, `stack_title_lead`, dan `stack_title_accent`.
   - Tambahkan satu key `stack_title`: `"Fondasi yang saya andalkan."` (`id`) dan `"Crafted with the right tools."` (`en`).
   - Jangan edit `src/paraglide/` manual; cukup jalankan kompilasi lewat `bun run typecheck`.
3. **`tests/api/profile.spec.ts`**
   - Sesuaikan `assertStackSection`:
     - Kicker: `stack.getByTestId('stack-kicker')` harus tepat `03`; tidak boleh memuat `TECHNICAL STACK` maupun `KAPABILITAS TEKNIS`.
     - Judul: teks persis sesuai bahasa; `#stack-title span` berjumlah `0` (tidak ada span bergaya italic), dan `#stack-title` tidak memiliki turunan dengan `font-style: italic`.
   - Pertahankan tes deterministik yang sudah ada: dua state, 5 item per baris, 4 pemisah `aria-hidden` per baris, 1440/768/390/320 px, ID/EN, light/dark, tanpa overflow, tanpa Education, screenshot per state.
   - Simpan screenshot di `.tools/state/wave-17/`.
4. **`docs/agents/wave-17-tukang-handoff.md`**
   - Tulis laporan serah terima mengikuti [template](./coder-tukang-handoff-template.md), termasuk bukti dua state, hasil gate aktual, dan `git status --short --branch`.

### Di luar cakupan (JANGAN disentuh)

- Schema database, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`.
- Section Hero, `01` About, `02` Projects, `04` Contact, footer.
- Enam file `.svg` untracked di `public/`.
- Motion, CMS/API Tech Stack, Bruno, deploy/VPS.

## Kriteria penerimaan

- Kicker Section `03` hanya berisi `03` pada ID dan EN; tidak ada `TECHNICAL STACK`, `KAPABILITAS TEKNIS`, atau titik tengah.
- Judul `Fondasi yang saya andalkan.` / `Crafted with the right tools.` tampil sebagai satu gaya tipografi utuh: tidak ada serif italic, tidak ada span pembungkus, dan seluruh frasa memakai bobot/font yang sama.
- Tes membuktikan kedua state secara deterministik dalam satu kali `bun run test:api`: state kosong (tanpa `#contact`, tanpa intro profil) dan state terbit (dengan `#contact` dan intro sintetis).
- Setiap baris menampilkan 5 item Lorem dan 4 pemisah; empat label kategori sesuai bahasa.
- Tidak ada horizontal overflow pada 320–1440 px, kedua tema dan bahasa.
- Kode mengikuti [coding standards](./coding-standards.md): named arrow function, tipe konkret, tanpa `any` manual, tanpa side effect baru.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` pada file yang diubah, dan `./scripts/rtk git diff --check`.
- `bun run check` lokal kemungkinan tetap gagal hanya karena `.claude/settings.local.json` yang untracked; laporkan hasil aktual dan jangan ubah konfigurasi tooling.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 17 pada branch codex/portfolio-rewrite (baseline commit e3f0d09; revisi tes Wave 16 sudah lulus audit dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/wave-16-handoff.md, docs/agents/wave-16-reaudit.md, dan docs/agents/wave-17-handoff.md.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang dan coding-standards; jangan mengubah di luar scope.

Keputusan desain baru Andri (7 Desember 2026):
1. Kicker Section 03 tidak lagi memakai kata-kata. Hapus label "TECHNICAL STACK" / "KAPABILITAS TEKNIS" dan titik pemisah di kedua bahasa; kicker hanya menampilkan "03" dengan warna aksen dan tabular-nums. Tambahkan data-testid="stack-kicker".
2. Judul Section 03 memakai satu tipografi utuh. Hapus span serif italic; "the right tools." / "saya andalkan." memakai font dan bobot yang sama dengan "Crafted with" / "Fondasi yang" (font-editorial-heavy). Copy tetap: ID "Fondasi yang saya andalkan.", EN "Crafted with the right tools."

Implementasi:
- public-profile.tsx: sederhanakan kicker; render judul sebagai satu pesan tanpa span; pertahankan leading/tracking/wrap dan skala responsif.
- messages/id.json dan en.json: hapus stack_kicker_label, stack_title_lead, stack_title_accent; tambah stack_title. Jangan edit src/paraglide manual.
- tests/api/profile.spec.ts: sesuaikan assertStackSection — kicker tepat "03" dan tidak memuat label lama; judul teks persis dan tidak punya span/italic. Pertahankan tes deterministik yang sudah ada: dua state (withPreservedProfileState + clearPublication lalu PUT/publish oleh owner), 5 item per baris, 4 pemisah, 1440/768/390/320 px, ID/EN, light/dark, tanpa overflow, tanpa Education. Simpan screenshot di .tools/state/wave-17/.
- Tulis docs/agents/wave-17-tukang-handoff.md sesuai template dengan bukti dua state, hasil gate aktual, dan git status.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Catat hasil aktual bun run check (kegagalan lokal hanya karena .claude/settings.local.json yang untracked tidak boleh "diperbaiki" dengan mengubah konfigurasi repo). Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

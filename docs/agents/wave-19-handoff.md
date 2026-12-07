# Wave 19 — Slicing Section 04 Experience

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline: commit `42b1ef0` (Wave 18 lulus dan sudah di-commit). Fokus wave ini **slicing visual dan responsivitas** dengan data placeholder; integrasi CMS/schema ditunda.

## Keputusan Andri — 7 Desember 2026

1. **Section `04` berisi Experience**, menggantikan posisi Contact pada urutan Home. Urutan baru: Hero → `01` About → `02` Projects → `03` Tech Stack → **`04` Experience** → `05` Contact → footer.
2. **Tanpa wording label section.** Kicker hanya menampilkan nomor `04`; jangan tulis `EXPERIENCE`, `PENGALAMAN`, atau `04 · EXPERIENCE` seperti gambar referensi. Pola ini sama dengan kicker Section `03` yang hanya `03`.
3. **Tipografi mengikuti konsep project**, bukan gaya pada gambar referensi. Judul memakai `font-editorial-heavy` yang sama dengan Section `03`, satu pesan utuh tanpa span serif italic. Frasa italic `been.` pada gambar **tidak** diikuti.
4. **Contact bergeser menjadi Section `05`.** Kicker Contact berubah dari `04` menjadi `05`; isi dan perilaku Contact tidak berubah.
5. **Slicing dulu dengan placeholder.** Belum ada perubahan schema, migrasi, API, form admin, atau model CMS Experience. Data pengalaman nyata dan integrasi CMS menjadi wave terpisah setelah struktur visual disetujui.

## Copy sementara

- Judul:
  - `id`: **Jejak yang saya lalui.** (provisional; boleh dikoreksi Andri sebelum integrasi)
  - `en`: **Where I've been.**
- Tiga baris placeholder; jangan memakai nama perusahaan/klien nyata atau data dari gambar referensi:
  - `2024 — Sekarang` / `2024 — Present`
  - `2022 — 2024`
  - `2020 — 2022`
- Peran/perusahaan placeholder: `Peran Contoh · Perusahaan Contoh`, `Peran Sebelumnya · Perusahaan Sebelumnya`, `Peran Awal · Perusahaan Awal` (EN: `Sample Role · Sample Company`, `Previous Role · Previous Company`, `Early Role · Early Company`).
- Deskripsi: dua baris Lorem ipsum pendek per baris, jelas sementara.

## Scope dan batas pekerjaan

### Yang dikerjakan

1. **Komponen baru `src/modules/profile/components/public-experience-section.tsx`**
   - Named arrow function `ExperienceSection` dengan props `{ locale: ProfileLocale }`.
   - `<section id="experience" aria-labelledby="experience-title">` dengan padding vertikal yang konsisten dengan Section `03`.
   - Kicker: `<div data-testid="experience-kicker" className="mb-4 text-type-editorial-label tabular-nums text-editorial-accent">04</div>`.
   - Judul `h2#experience-title`: satu pesan `m.experience_title`, kelas `text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink`, plus skala mobile yang sama dengan Section `03`. Tanpa `<span>` atau italic.
   - Daftar semantik `<ol>` berisi tiga `<li>`, masing-masing:
     - Desktop/tablet: grid dua kolom asimetris `grid-cols-[minmax(9rem,0.28fr)_minmax(0,1fr)]`; kolom kiri periode kecil `tabular-nums text-editorial-muted`, kolom kanan peran/perusahaan dan deskripsi.
     - Mobile (`max-[760px]`): satu kolom, periode di atas peran, tanpa overflow hingga `320px`.
     - Garis `border-editorial-rule` di atas tiap baris dan di bawah daftar.
   - Peran/perusahaan memakai `h3` semantik; perusahaan bisa berupa span setelah `·` dengan warna muted. Deskripsi memakai `text-type-editorial-body` dan `max-w-[60ch]`.
2. **`src/modules/profile/components/public-profile.tsx`**
   - Impor `ExperienceSection` dan render tepat setelah `TechStackSection`, sebelum `ProfileContact`.
   - Section Experience selalu dirender, termasuk saat profil kosong dan preview, sama seperti TechStack.
3. **`src/modules/profile/components/public-profile-contact.tsx`**
   - Ubah nomor kicker dari `04` menjadi `05`. Jangan ubah markup/link/perilaku lain.
4. **`messages/id.json` dan `messages/en.json`**
   - Tambah `experience_title`: `"Jejak yang saya lalui."` (ID) dan `"Where I've been."` (EN).
   - Placeholder baris boleh hardcoded per locale di komponen (seperti item Lorem TechStack), tidak perlu key Paraglide.
   - Jangan edit `src/paraglide/` manual; jalankan `bun run typecheck`.
5. **Tes Playwright di `tests/api/profile.spec.ts`**
   - Perluas matriks Section `03` yang sudah ada agar sekaligus memeriksa Section `04` pada kedua state dan 32 kombinasi viewport/bahasa/tema. Ganti nama helper/tes agar mencakup kedua section.
   - Assertion Experience:
     - `#experience` terlihat; `experience-kicker` tepat `04`; tidak memuat `EXPERIENCE`/`PENGALAMAN`.
     - `#experience-title` tepat sesuai bahasa; tidak punya `<span>` dan `font-style: normal`; `font-weight: 850` sama seperti Section `03`.
     - Tiga baris, periode/peran/perusahaan sesuai bahasa, deskripsi Lorem tampil.
     - Contact saat terbit memakai kicker `05`; saat kosong `#contact` tetap tidak ada.
   - Pertahankan seluruh assertion Tech Stack, overflow, tanpa Education, dan pemulihan state.
   - Simpan screenshot baru di `.tools/state/wave-19/`: `stack-*` dan `experience-*` untuk dua state × ID/EN × light/dark × 1440/768/390/320.
6. **`docs/agents/wave-19-tukang-handoff.md`**
   - Tulis laporan sesuai [template](./coder-tukang-handoff-template.md): file berubah, bukti visual, hasil gate aktual, dan `git status --short --branch`.

### Di luar cakupan (JANGAN disentuh)

- Schema database, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, PostCSS/token global.
- Hero, `01` About, `02` Projects, `03` Tech Stack, isi Contact, footer.
- Enam file `.svg` untracked di `public/`.
- Motion/animasi, CMS Experience, Bruno, deploy/VPS.
- Dev server yang berjalan di port `3000`; biarkan atau hentikan secara sadar, tetapi jangan ubah konfigurasi test/port.

## Kriteria penerimaan

- Section `04` tampil di Home pada state profil kosong, terbit, dan preview; kicker hanya `04` tanpa kata `Experience`/`Pengalaman`.
- Judul satu tipografi utuh, tanpa serif italic/span; copy ID/EN sesuai di atas (provisional).
- Tiga baris placeholder dengan periode di kiri pada desktop, menumpuk rapi di mobile; tidak ada horizontal overflow pada 320–1440 px, kedua tema dan bahasa.
- Contact kini bernomor `05`; perilaku contact tidak berubah.
- Kode mengikuti [coding standards](./coding-standards.md): named arrow function, tipe konkret, tanpa `any` manual, komponen di file sendiri (Wave 18), tanpa side effect baru.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` pada file yang diubah, dan `./scripts/rtk git diff --check`.
- `bun run check` lokal kemungkinan tetap gagal hanya karena `.claude/settings.local.json` untracked; laporkan hasil aktual dan jangan ubah konfigurasi tooling.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 19 pada branch codex/portfolio-rewrite (baseline commit 42b1ef0; Wave 18 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, .agents/skills/copywriting/SKILL.md, docs/agents/wave-17-handoff.md, docs/agents/wave-18-handoff.md, dan docs/agents/wave-19-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, copywriting, dan coding-standards. Copy placeholder harus jelas sementara; jangan memakai nama klien/perusahaan nyata atau data dari gambar referensi.

Keputusan Andri:
1. Section 04 Home menampilkan Experience. Urutan: 03 Tech Stack → 04 Experience → 05 Contact.
2. Kicker hanya "04" — jangan tulis EXPERIENCE/PENGALAMAN atau "04 · EXPERIENCE".
3. Judul mengikuti tipografi project: satu pesan utuh, font-editorial-heavy, tanpa span/serif italic. ID "Jejak yang saya lalui.", EN "Where I've been." (provisional).
4. Contact dipindah nomornya menjadi 05.
5. Slicing dulu; tanpa perubahan schema/CMS/API.

Implementasi:
- Buat src/modules/profile/components/public-experience-section.tsx berisi ExperienceSection dengan section#experience, kicker data-testid="experience-kicker" hanya "04", h2#experience-title, dan <ol> tiga baris placeholder. Desktop dua kolom (periode kiri, peran/perusahaan+deskripsi kanan); mobile satu kolom; border-editorial-rule; tanpa overflow sampai 320px.
- Render ExperienceSection di public-profile.tsx tepat setelah TechStackSection dan sebelum ProfileContact. Selalu render, termasuk profil kosong dan preview.
- Ubah kicker ProfileContact dari 04 menjadi 05.
- Tambah experience_title di messages/id.json dan en.json. Jangan edit src/paraglide manual.
- Perluas tes matriks Section 03 agar juga memeriksa Section 04: kicker tepat 04 tanpa label, judul tepat dan uniform (tanpa span, font-style normal, weight 850), tiga baris placeholder, Contact 05 saat terbit dan tidak ada saat kosong, tetap tanpa overflow/Education. Simpan screenshot stack-* dan experience-* di .tools/state/wave-19/.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-19-tukang-handoff.md sesuai template dengan bukti dua state, screenshot, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

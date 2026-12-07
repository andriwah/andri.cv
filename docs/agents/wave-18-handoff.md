# Wave 18 — Pisahkan komponen anak dari `public-profile.tsx`

Status: **direncanakan, menunggu Wave 17 lulus audit dan di-commit mandor**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline: HEAD setelah commit Wave 17; tukang wajib memeriksa `git log -1`, `git status`, dan diff sebelum mulai. Ini refactor murni: **tidak ada perubahan perilaku, markup, teks, atau visual.**

## Masalah

[public-profile.tsx](../../src/modules/profile/components/public-profile.tsx) berisi 556 baris dan mendefinisikan lima komponen sekaligus:

- `PublicHome` (induk)
- `TechStackSection`
- `ProfileContact`
- `HomeProjectCardView`
- `ProjectSection`

Ini melanggar [standar split kode](./coding-standards.md): file komponen induk hanya boleh memuat induk dan komposisinya; komponen anak dengan tanggung jawab sendiri harus berada di file masing-masing. Pola yang benar sudah dipakai `public-navigation.tsx` dan `public-identity-map.tsx`, yang dipisahkan dari induknya.

## Keputusan struktur

Pindahkan kode secara **verbatim** ke file berikut. Nama komponen, props, urutan JSX, className, `data-testid`, dan pesan i18n tidak berubah.

| File baru                                                           | Isi                                               | Modul    |
| ------------------------------------------------------------------- | ------------------------------------------------- | -------- |
| `src/modules/profile/components/public-tech-stack-section.tsx`      | `TechStackSection` dan tipe privat `TechStackRow` | profile  |
| `src/modules/profile/components/public-profile-contact.tsx`         | `ProfileContact`                                  | profile  |
| `src/modules/projects/components/home-project-card.tsx`             | `HomeProjectCardView`                             | projects |
| `src/modules/projects/components/home-projects-section.tsx`         | `ProjectSection`                                  | projects |
| `src/modules/profile/components/public-profile.tsx` (dipertahankan) | hanya `PublicHome` + impor empat komponen di atas | profile  |

Komponen kartu dan section proyek berada di modul `projects` sesuai [arsitektur](./portfolio-architecture.md) — komponen editorial khusus proyek tinggal di modul proyek, bukan di modul profil.

### Aturan pemindahan

1. **Pindahkan utuh.** Jangan menulis ulang logika, mengubah class Tailwind, mengganti nama prop, atau "merapikan" markup dalam wave ini. Diff yang diharapkan: file baru berisi blok komponen yang sama; `public-profile.tsx` hanya kehilangan blok tersebut dan menambah impor.
2. **Ekspor komponen anak** dari file barunya (`export const ...`), lalu impor di `public-profile.tsx`. Tipe privat (`TechStackRow`) tetap privat di file pemiliknya.
3. **Perbaiki impor saja:** React hooks hanya di file yang memakainya; `m` dari `../../../paraglide/messages.js`; tipe profil dari `../schemas` (profile) atau `../../profile/schemas` (projects); tipe proyek dari `../home-projects` (projects). Pastikan tidak ada impor melingkar.
4. **Jangan memindahkan** `PublicIdentityMap` atau `PublicNavigation`; keduanya sudah terpisah. `public-navigation.tsx` masih memuat helper privat kecil (`PublicLogo`, `LetsTalkPill`) dan menjadi kandidat wave terpisah bila Andri menghendaki aturan yang sama untuk helper kecil.
5. **Tidak ada perubahan tes.** Seluruh tes yang ada harus lulus tanpa diubah. Jika ada impor tes yang menunjuk komponen anak (saat ini tidak ada), sesuaikan hanya path impornya.
6. Di luar cakupan: perilaku, teks, CMS/schema/API, CSS, Section lain, motion, dan enam SVG untracked di `public/`.

## Kriteria penerimaan

- `public-profile.tsx` hanya mendefinisikan `PublicHome` (satu komponen) dan mengimpor empat komponen anak.
- Setiap file baru mendefinisikan tepat satu komponen yang diekspor, ditambah tipe/konstanta privat yang memang hanya dipakai komponen tersebut.
- Tidak ada perubahan pada DOM, teks, class, urutan section, `data-testid`, atau pesan i18n. Screenshot Home sebelum/sesudah identik pada 1440 dan 390 px, ID/EN, light/dark.
- Tidak ada impor melingkar, impor tak terpakai, atau `any` manual.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` pada file yang diubah, dan `./scripts/rtk git diff --check`.

## Bukti serah terima

Tulis `docs/agents/wave-18-tukang-handoff.md` mengikuti [template](./coder-tukang-handoff-template.md): daftar file baru/diubah, bukti pemindahan verbatim, screenshot sebelum/sesudah di `.tools/state/wave-18/`, hasil gate aktual, dan `git status --short --branch`. **Berhenti untuk audit mandor; jangan commit, push, atau deploy.**

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 18 HANYA setelah Wave 17 lulus audit dan sudah di-commit mandor. Di branch codex/portfolio-rewrite, baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/portfolio-architecture.md, docs/agents/wave-17-handoff.md, dan docs/agents/wave-18-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan yang belum di-commit di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, dan coding-standards.

Ini refactor murni tanpa perubahan perilaku/visual. Pecah src/modules/profile/components/public-profile.tsx (556 baris, lima komponen) menjadi:
- src/modules/profile/components/public-profile.tsx: hanya PublicHome + impor komponen anak.
- src/modules/profile/components/public-tech-stack-section.tsx: TechStackSection + tipe privat TechStackRow.
- src/modules/profile/components/public-profile-contact.tsx: ProfileContact.
- src/modules/projects/components/home-project-card.tsx: HomeProjectCardView.
- src/modules/projects/components/home-projects-section.tsx: ProjectSection.

Pindahkan kode verbatim: jangan ubah props, markup, className, urutan, data-testid, atau teks. Ekspor komponen anak dari file barunya dan perbaiki impor saja. Komponen proyek dipindah ke modul projects sesuai arsitektur. Jangan mengubah tes, schema, CMS/API, CSS, Section lain, atau enam SVG untracked. Jangan memindahkan PublicIdentityMap/PublicNavigation.

Ambil screenshot Home sebelum dan sesudah pada 1440 dan 390 px, ID/EN, light/dark di .tools/state/wave-18/ dan pastikan tidak ada perbedaan. Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-18-tukang-handoff.md sesuai template dengan daftar file, bukti pemindahan, screenshot, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

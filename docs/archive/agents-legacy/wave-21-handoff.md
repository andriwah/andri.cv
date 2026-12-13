# Wave 21 — Footer signature: tahun, nama, dan logo

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline: commit `ccab270` (Wave 20 lulus dan sudah di-commit). Wave ini mengganti footer Home menjadi signature standar: tahun + nama di kiri, logo CMS di kanan.

## Keputusan

1. **Isi footer:** `© {tahun berjalan} {nama pemilik}` di kiri dan **logo CMS** di kanan. Tidak ada tagline, menu, atau wording tambahan.
2. **Logo memakai komponen yang sama dengan header:** mode Teks/Gambar, varian terang/gelap, fallback teks, dan tautan ke Home. Footer memakai ukuran lebih kecil; header tidak boleh berubah visual.
3. **Nama:** `profile.name`; jika profil kosong, fallback **Andri Wahyudi**.
4. **Tahun dinamis** dari `new Date().getFullYear()` (2026 saat ini), bukan hardcode.
5. **Back-to-top dihapus** dari footer. Tidak ada elemen lain di footer. Jika Andri ingin mempertahankannya, itu keputusan terpisah.
6. **Footer hanya untuk Home** pada wave ini. Footer halaman detail proyek/Jurnal di luar scope.
7. **Tidak menambah border baru pada footer** agar tidak muncul garis ganda dengan band Contact yang sudah `border-y`. Footer memakai spacing dan teks muted.
8. **Refactor file:** ekstrak `PublicLogo` dari `public-navigation.tsx` ke file sendiri dan buat `PublicFooter`; `public-profile.tsx` hanya mengimpor/menyusun. Mengikuti standar split komponen Wave 18.

## Copy

- `footer_copyright`: `© {year} {name}` (ID dan EN sama).
- `footer_name_fallback`: `Andri Wahyudi`.
- Hapus `back_to_top` dari messages hanya jika grep memastikan tidak dipakai lagi.

## Scope dan batas pekerjaan

### Yang dikerjakan

1. **`src/modules/profile/components/public-logo.tsx` (baru)**
   - Pindahkan `PublicLogo` dari `public-navigation.tsx` secara verbatim; tambahkan prop `variant?: 'header' | 'footer'` (default `header`).
   - `header`: kelas dan markup persis seperti sekarang, termasuk `text-type-editorial-wordmark`, `max-h-12`, `max-w-40`, dan perilaku mobile.
   - `footer`: ukuran lebih kecil (`text-sm font-extrabold leading-none`; gambar `max-h-8 max-w-28`), `min-h-11`, tetap `<a href={`/${locale}`}>` dengan alt/teks logo.
   - Pertahankan state `lightFailed`/`darkFailed`, fallback teks, dan `mediaUrl` preview/publik.
2. **`src/modules/profile/components/public-navigation.tsx`**
   - Hapus definisi lokal `PublicLogo`; impor dari file baru. Jangan ubah markup/perilaku header lain.
3. **`src/modules/profile/components/public-footer.tsx` (baru)**
   - Named arrow function `PublicFooter` dengan props `{ profile, locale, mediaReferences, isPreview }`.
   - `<footer data-testid="public-footer" className="editorial-footer flex min-h-20 flex-col items-start justify-center gap-4 py-6 text-type-editorial-label text-editorial-body sm:flex-row sm:items-center sm:justify-between">`.
   - Kiri: `<p className="m-0">{m.footer_copyright({ year: String(new Date().getFullYear()), name }, { locale })}</p>` dengan `name = profile?.name.trim() || m.footer_name_fallback({}, { locale })`.
   - Kanan: `<PublicLogo variant="footer" ... />` dengan `data-testid="footer-logo"` (tambahkan test id di wrapper logo).
   - Jangan render tautan back-to-top.
4. **`src/modules/profile/components/public-profile.tsx`**
   - Ganti footer inline dengan `<PublicFooter profile={profile} locale={locale} mediaReferences={mediaReferences} isPreview={isPreview} />`; impor komponen.
5. **`messages/id.json` dan `messages/en.json`**
   - Tambah `footer_copyright` dan `footer_name_fallback`; hapus `back_to_top` jika tidak dipakai lagi.
   - Jangan edit `src/paraglide/` manual; jalankan `bun run typecheck`.
6. **`tests/api/profile.spec.ts`**
   - Tambah assertion footer pada matriks dua state:
     - `public-footer` terlihat; teks memuat `© {tahun sekarang}` dan nama profil (state terbit) atau `Andri Wahyudi` (state kosong).
     - `footer-logo` menaut ke `/${locale}` dan memiliki accessible name dari teks/gambar logo.
     - Footer tetap terlihat di preview; `.editorial-footer` tetap ada.
   - Simpan screenshot `.tools/state/wave-21/footer-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
   - Pertahankan seluruh assertion Contact/Tech Stack/Experience/overflow/state.
7. **`docs/agents/wave-21-tukang-handoff.md`**
   - Laporan sesuai [template](./coder-tukang-handoff-template.md), termasuk bukti header tidak berubah dan footer light/dark/mobile.

### Di luar cakupan (JANGAN disentuh)

- Schema database, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, token global.
- Section Hero/About/Projects/Tech Stack/Experience/Contact.
- Footer halaman detail proyek/Jurnal.
- Motion, CMS baru, Bruno, deploy/VPS.
- Enam SVG untracked di `public/`.
- Perubahan manual `public-navigation.tsx` di luar ekstraksi logo (jika ada) dan dev server port 3000.

## Kriteria penerimaan

- Footer menampilkan `© {tahun berjalan} {nama}` dan logo CMS (teks atau gambar) di kanan; mobile menumpuk rapi, desktop kiri-kanan; tanpa overflow 320–1440 px, ID/EN, light/dark.
- Tahun mengikuti tahun berjalan; nama memakai profil atau fallback `Andri Wahyudi`; logo memakai mode/varian CMS dan fallback teks.
- Logo footer menaut ke Home dan punya accessible name; tidak ada tautan mati.
- Header tidak berubah visual setelah ekstraksi `PublicLogo`; seluruh tes navigasi/logo lama lulus.
- Tidak ada perubahan schema/CMS/API/CSS/Section lain; 6 SVG tetap untracked.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` pada file yang diubah, dan `./scripts/rtk git diff --check`.
- `bun run check` lokal kemungkinan tetap gagal hanya karena `.claude/settings.local.json` untracked; laporkan hasil aktual dan jangan ubah konfigurasi tooling.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 21 pada branch codex/portfolio-rewrite (baseline commit ccab270; Wave 20 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/wave-18-handoff.md, docs/agents/wave-20-handoff.md, dan docs/agents/wave-21-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, dan coding-standards.

Keputusan Andri:
1. Footer Home menjadi signature standar: "© {tahun berjalan} {nama}" di kiri dan logo CMS di kanan. Tidak ada tagline/menu/wording tambahan.
2. Logo memakai komponen yang sama dengan header (mode Teks/Gambar, varian tema, fallback teks); ukuran footer lebih kecil dan header tidak boleh berubah visual.
3. Nama memakai profile.name; fallback "Andri Wahyudi" saat profil kosong. Tahun memakai new Date().getFullYear().
4. Back-to-top dihapus dari footer. Footer halaman proyek/Jurnal di luar scope.
5. Refactor: ekstrak PublicLogo ke public-logo.tsx dengan variant header/footer, buat PublicFooter di public-footer.tsx, dan public-profile.tsx hanya mengimpor/menyusun.

Implementasi:
- public-logo.tsx: pindahkan PublicLogo verbatim, tambah variant header (default, kelas sekarang) dan footer (text-sm, gambar max-h-8 max-w-28), pertahankan fallback/media/preview, tambah data-testid="footer-logo" pada wrapper saat variant footer.
- public-navigation.tsx: impor PublicLogo dari file baru; hapus definisi lokal; jangan ubah header lain.
- public-footer.tsx: footer data-testid="public-footer" className editorial-footer flex ...; copyright dengan footer_copyright({year,name}); name dari profile atau footer_name_fallback; PublicLogo variant="footer" di kanan; tanpa back-to-top.
- public-profile.tsx: render PublicFooter dengan profile/locale/mediaReferences/isPreview; hapus footer inline.
- messages/id.json + en.json: tambah footer_copyright dan footer_name_fallback; hapus back_to_top jika tidak dipakai. Jangan edit src/paraglide manual.
- tests/api/profile.spec.ts: footer tampil/tahun/nama/logo link di kedua state, preview, screenshot footer-* di .tools/state/wave-21/ (32 file); pertahankan assertion lain.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Buktikan header tidak berubah secara visual dan footer rapi di 1440/768/390/320 px, ID/EN, light/dark. Tulis docs/agents/wave-21-tukang-handoff.md sesuai template dengan bukti, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

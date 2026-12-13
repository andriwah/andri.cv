# Wave 25 — Contact buttons dari CMS

Status: **siap dikerjakan coder/tukang**, 8 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline `6d0317c` (Wave 24). Wave ini membuat tombol Contact sepenuhnya data-driven; judul besar tetap hardcode.

## Keputusan

1. **Judul/kicker Contact hardcode** (`05`, headline dua baris, subcopy) — tidak berubah.
2. **Daftar tombol dari CMS** (`contactButtons`), bisa ditambah/dihapus/diurutkan. Setiap tombol punya label ID/EN, jenis/ikon, href, dan toggle aktif. Maksimal 6 tombol.
3. **Default tiga tombol disabled**: Email, GitHub, LinkedIn. Section Contact **selalu dirender**, termasuk saat profil kosong; tombol default tampil disabled, bukan link.
4. **Jenis tombol:** `email`, `github`, `linkedin`, `cv`, `custom`.
   - Email: href berisi alamat email; komponen membentuk `mailto:`.
   - GitHub/LinkedIn/custom: href https; GitHub harus `github.com`, LinkedIn harus `linkedin.com`.
   - CV: href tidak dipakai; komponen memakai `cvMediaId` publik/preview. Tanpa CV, tombol disabled.
   - Custom memakai ikon tautan generik.
5. **Tombol pertama memakai gaya primer**, sisanya sekunder. Urutan CMS menentukan tampilan.
6. **Tombol disabled** dirender sebagai `<button disabled>`, bukan tautan mati. Tombol aktif dirender `<a>`; tautan eksternal `target="_blank"`/`rel="noreferrer"`.
7. **Subcopy** memakai varian email hanya jika ada tombol email aktif; selain itu varian links. Header “Mari Bicara” tetap memakai `profile.contact.email` dan tidak berubah.
8. **Footer logo** tetap mengikuti header; tidak ada perubahan footer.

## Model data (content JSON profil)

```ts
contactButtons: Array<{
  id: string
  label: { id: string; en: string }
  kind: 'email' | 'github' | 'linkedin' | 'cv' | 'custom'
  href: string
  enabled: boolean
}>
```

- Maksimal 6; label maks 80; href maks 300.
- Default `emptyProfileDraft` berisi tiga tombol disabled:
  - Email — label `Email saya`/`Email me`, kind `email`, href kosong.
  - GitHub — label `GitHub`, kind `github`, href kosong.
  - LinkedIn — label `LinkedIn`, kind `linkedin`, href kosong.
- `contactButtons` default tiga tombol untuk JSON lama; fallback publik yang sama bila array kosong.
- Validasi:
  - Enabled email harus email valid; enabled GitHub/LinkedIn/custom harus https yang valid dan host sesuai.
  - Disabled boleh href kosong.
  - Enabled CV memerlukan `cvMediaId` saat publish (error field tombol/CV).
- Tidak ada migrasi DB/route API baru; content JSON lewat save/publish yang ada.

## Scope teknis

### Schema dan admin

- `src/modules/profile/schemas.ts`: tambah schema `contactButtons`, default tiga tombol, tipe, dan `emptyProfileDraft`; `profileFormSchema`.
- `src/modules/profile/components/profile-contact-buttons-fields.tsx` baru:
  - Daftar tombol dengan Tambah/Hapus/Naik/Turun; maks 6; ID `crypto.randomUUID()`.
  - Field label ID/EN, select jenis (Email/GitHub/LinkedIn/CV/Custom), href, checkbox aktif.
  - Bantuan konteks: email → alamat email; URL → https; CV → memakai file CV yang diunggah; tombol nonaktif tidak dirender sebagai link.
  - Error per field/server; label aksesibel; tombol disabled pada batas.
- `profile-admin-form.tsx`: pasang section tombol Contact setelah Contact fields; pesan admin baru; jangan ubah field contact lama (email/LinkedIn/GitHub untuk header).
- `getProfilePublishErrors`/server: validasi tombol aktif dan CV; error field sesuai; jangan melemahkan validasi lama.

### Public

- `public-profile-contact.tsx`:
  - Hapus early-return yang menyembunyikan section; section selalu render.
  - Ambil `contactButtons` dari profil; jika kosong pakai default tiga tombol disabled.
  - Render tombol sesuai urutan: pertama primer (`bg-editorial-ink text-editorial-paper`), lainnya sekunder.
  - Ikon: Mail, brand GitHub/LinkedIn inline, Download untuk CV, ikon tautan generik untuk custom.
  - Enabled email → `mailto:`; GitHub/LinkedIn/custom → href; CV → `/api/media/<id>` atau `/api/admin/media/<id>`; external target/rel.
  - Disabled → `<button type="button" disabled>` dengan label/ikon; tidak ada href.
  - Subcopy email vs links berdasarkan tombol email aktif.
  - `title`/kicker tetap; jangan ubah headline.
- `public-profile.tsx`: tidak perlu prop baru; komponen membaca `profile?.contactButtons ?? []`. Pastikan `cvMediaId`/`isPreview` tetap diteruskan.
- Header CTA tetap memakai `profile.contact.email`; footer tidak berubah.

### Messages

- Tambah heading/help/tombol/label admin untuk daftar tombol dan opsi jenis.
- Default label tombol di schema; key `contact_email_action`/`contact_cv_action` boleh dipakai sebagai placeholder/default bila sesuai; hapus key yang tidak dipakai setelah grep.
- Jangan edit `src/paraglide/` manual.

### Tes dan bukti

- Admin: default 3 tombol disabled; tambah/hapus/urutkan; edit label/href/jenis/enabled; simpan/publish; draft isolation; URL/email invalid → 400; maks 6.
- Public:
  - State kosong/sparse: `#contact` tetap tampil dengan 3 tombol disabled, tanpa href, subcopy links.
  - State terbit dengan tombol configured: label ID/EN, href/target/rel, email `mailto:`, CV URL, custom; toggle off/disabled tidak menjadi link.
  - Tombol pertama primer; urutan mengikuti CMS.
  - Header CTA tetap email profil; footer/logo tidak berubah.
- Perbarui assertion Contact lama yang mengandalkan tombol otomatis dari `profile.contact` (termasuk sparse contact yang sebelumnya menyembunyikan section) dan tes CV.
- Screenshot `.tools/state/wave-25/`: Contact default/configured pada 1440/768/390/320, ID/EN, light/dark.
- Pertahankan seluruh tes Wave 10–24, auth, SEO, media, projects, stack, experience, footer.

## Kriteria penerimaan

- Contact selalu tampil dengan judul/kicker tetap dan default 3 tombol disabled bila data kosong.
- Admin dapat mengubah/menambah/menghapus/mengurutkan tombol beserta label ID/EN, jenis, href, dan toggle aktif; maks 6.
- Hanya tombol aktif dengan data valid yang menjadi tautan; email `mailto:`, CV memakai media, external target/rel; tidak ada tautan mati.
- Subcopy memakai varian email hanya jika email aktif; header CTA dan footer tidak berubah.
- Draft tidak bocor; publish membawa daftar tombol; validasi server berjalan; JSON lama tetap terbaca.
- Tidak ada migrasi DB/route API/CSS global/Section lain.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` file yang diubah, `./scripts/rtk git diff --check`.
- `bun run check` lokal boleh tetap gagal hanya karena `.claude/settings.local.json`; laporkan aktual.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 25 pada branch codex/portfolio-rewrite (baseline commit 6d0317c; Wave 24 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/portfolio-cms-integration-plan.md, docs/agents/wave-20-handoff.md, docs/agents/wave-24-handoff.md, dan docs/agents/wave-25-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, dan coding-standards.

Keputusan Andri:
1. Judul/kicker Contact tetap hardcode. Daftar tombol dari CMS (contactButtons): label ID/EN, jenis/ikon, href, toggle aktif; bisa tambah/hapus/urutkan; maks 6.
2. Default 3 tombol disabled: Email, GitHub, LinkedIn. Section Contact selalu tampil, termasuk profil kosong; disabled bukan link.
3. Jenis: email, github, linkedin, cv, custom. Email memakai alamat email -> mailto; GitHub/LinkedIn/custom https dengan host sesuai; CV memakai cvMediaId (preview/publik); custom ikon tautan.
4. Tombol pertama primer; lainnya sekunder. Subcopy email hanya jika ada email aktif; header CTA tetap profile.contact.email; footer/logo tidak berubah.
5. Tidak ada migrasi DB/route API baru; data di content JSON.

Implementasi:
- schemas.ts: contactButtons (maks 6, label/href limits), default 3 disabled, emptyProfileDraft/profileFormSchema, validasi enabled per jenis; publish memvalidasi CV jika tombol CV aktif.
- Admin: buat profile-contact-buttons-fields.tsx (tambah/hapus/naik/turun, maks 6, id randomUUID, label ID/EN, select jenis, href, checkbox aktif, error); pasang di profile-admin-form.tsx; pesan admin.
- Public: public-profile-contact.tsx selalu render; pakai profile.contactButtons/default 3 disabled; render disabled button vs anchor sesuai enabled+valid; ikon Mail/GitHub/LinkedIn/Download/Link; tombol pertama primer; subcopy email/links berdasarkan email aktif; CV memakai cvMediaId/isPreview. Header/footer tidak berubah.
- Tes: default 3 disabled di empty/sparse, configured buttons (email/github/linkedin/custom/cv) label/href/target/rel, toggle off/disabled bukan link, admin add/remove/reorder, invalid URL/email 400, maks 6, draft isolation, preview; perbarui assertion Contact lama dan tes CV; screenshot .tools/state/wave-25/.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-25-tukang-handoff.md sesuai template dengan bukti default/configured, screenshot, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

# Wave 25 Tukang Handoff — Contact buttons dari CMS

Tanggal: 8 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `6d0317c` · HEAD saat pengerjaan: `ab53ddd` (commit handoff Wave 25; tidak menyentuh source Wave 25)

## Cakupan

- Judul/kicker Contact tetap hardcode; daftar tombol berasal dari `profile.contactButtons`.
- Default tiga tombol disabled (Email, GitHub, LinkedIn); Contact selalu dirender, termasuk profil kosong.
- Tombol aktif saja yang menjadi `<a>`; disabled dirender `<button disabled>` tanpa href.
- Jenis: `email`, `github`, `linkedin`, `cv`, `custom`; Email → `mailto:`, GitHub/LinkedIn/custom → https host sesuai, CV → `cvMediaId` preview/publik, custom ikon tautan.
- Tombol pertama primer, lainnya sekunder; subcopy email hanya bila ada tombol email aktif; header CTA/footer tidak berubah.
- Data di content JSON; tidak ada migrasi DB atau route API baru.

## Model dan validasi

```ts
contactButtons: Array<{
  id: string
  label: { id: string; en: string }
  kind: 'email' | 'github' | 'linkedin' | 'cv' | 'custom'
  href: string
  enabled: boolean
}>
```

- Maks 6; label maks 80; href maks 300.
- Default `emptyProfileDraft`: tiga tombol disabled (Email saya/Email me, GitHub, LinkedIn).
- Schema `contactButtons` memvalidasi tombol aktif: email valid; GitHub `github.com` https; LinkedIn `linkedin.com` https; custom https. CV tidak memakai href; publish memvalidasi `cvMediaId` bila tombol CV aktif.
- JSON lama mendapat default tiga tombol disabled.

## Perubahan

| Area       | File / perubahan                                                                                                                                                                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema     | `src/modules/profile/schemas.ts`: tipe/default `contactButtons`, superRefine URL/email, validasi CV saat publish, field di `emptyProfileDraft`/`profileFormSchema`.                                                                                |
| Admin      | `profile-contact-buttons-fields.tsx` baru: tambah/hapus/naik/turun, maks 6, ID `crypto.randomUUID()`, label ID/EN, select jenis, href, checkbox aktif, help kontekstual, error per field. Dipasang di `profile-admin-form.tsx`.                    |
| Public     | `public-profile-contact.tsx` selalu render; default 3 disabled; tombol configured dengan ikon Mail/GitHub/LinkedIn/Download/Link; primer untuk indeks 0; disabled `<button>`; subcopy berdasarkan email aktif; CV memakai `cvMediaId`/`isPreview`. |
| Messages   | Heading/help/tombol/label admin Contact buttons + `contact_custom_action`. Paritas **280/280**.                                                                                                                                                    |
| Media test | Tes CV diperbarui: tombol CV dikonfigurasi saat publish, dan dihapus saat CV dilepas.                                                                                                                                                              |

## Bukti kriteria

| Kriteria                   | Bukti                                                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contact selalu tampil      | Matriks state kosong meng-assert `#contact` ada dengan 3 tombol disabled, subcopy links, tanpa href.                                                           |
| Configured buttons         | Matriks published meng-assert 6 tombol CMS: Email (`mailto:`), GitHub, LinkedIn, Custom, CV (`/api/media/<id>`), Disabled; label ID/EN; target/rel external.   |
| Primer/sekunder            | Tombol pertama memiliki kelas `bg-editorial-ink`; sisanya `border-editorial-rule`.                                                                             |
| Disabled bukan link        | Tombol disabled ber-tag `button`, `disabled`, tanpa atribut href.                                                                                              |
| Subcopy email/links        | Email subcopy saat email aktif; links subcopy saat sparse/default tanpa email aktif.                                                                           |
| Admin tambah/hapus/urutkan | Tes UI: tambah tombol ke-5, hapus, naik/turun, label awal tetap di posisi pertama.                                                                             |
| Validasi                   | PUT email invalid → 400 `contactButtons.0.href`; GitHub non-github.com → 400; 7 tombol → 400 `contactButtons`; CV aktif tanpa media → publish 400 `cvMediaId`. |
| Draft isolation            | Perubahan label draft tidak muncul di Home publik; preview admin menampilkan label draft.                                                                      |
| Header/footer              | Header CTA tetap `profile.contact.email`; footer tidak diubah.                                                                                                 |
| JSON lama                  | Default schema untuk `contactButtons` terbaca; tes Wave 10–24 tetap lulus.                                                                                     |

## Pemeriksaan

| Perintah                                 | Hasil aktual                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| `bun run lint`                           | LULUS · exit 0                                                               |
| `bun run typecheck`                      | LULUS · exit 0                                                               |
| `bun run build`                          | LULUS · exit 0                                                               |
| `bun run test:api` (suite penuh) — run 1 | **LULUS 40/40** · exit 0 · 2,8 menit                                         |
| `bun run test:api` (suite penuh) — run 2 | **LULUS 40/40** · exit 0 · 2,8 menit                                         |
| Tes Home isolated — 3 run                | LULUS 1/1 ×3 · 18,3 / 18,1 / 17,8 detik                                      |
| `bunx prettier --check` file diubah      | LULUS · exit 0                                                               |
| `./scripts/rtk git diff --check`         | LULUS · exit 0                                                               |
| `bun run check`                          | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore |

Catatan determinisme: tes Home isolated sempat gagal saat klik CTA tidak berpindah URL. Perbaikan tes: tunggu hidrasi (`waitForStartHydration`) setelah navigasi, lalu aktifkan link terfokus dengan Enter dan `waitForURL` (bukan `click()` yang bergantung pada pointer/timing). Tidak ada retry, timeout tambahan, atau pelemahan assertion.

## Screenshot

- `.tools/state/wave-25/contact-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- Diperiksa langsung: `contact-empty-id-light-1440.png` (3 disabled, subcopy links) dan `contact-published-id-light-1440.png` (6 tombol configured, primer + CV + disabled).

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 25.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 4]`; 9 file `M` (schema, admin/public contact, messages, tiga file tes), `?? src/modules/profile/components/profile-contact-buttons-fields.tsx`, `?? docs/agents/wave-25-tukang-handoff.md`.
- Catatan: enam SVG sumber yang sebelumnya untracked tidak lagi muncul di worktree saat handoff ini; tukang tidak menghapusnya.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 25.

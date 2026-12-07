# Wave 24 — Tech Stack dan Experience dari CMS

Status: **siap dikerjakan coder/tukang**, 8 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline `ce5ed89` (Wave 23). Wave ini menghubungkan Section `03` dan `04` Home ke content JSON profil; tidak ada migrasi database.

## Keputusan

1. **Tech Stack:** empat kategori tetap (`frontend`, `backend`, `architecture`, `infra`); label ID/EN dan daftar item editable. Item dapat ditambah/dihapus/diurutkan (maksimal 8 per kategori) lewat teks satu item per baris. Default empat baris Lorem bila data kosong.
2. **Experience:** daftar terurut; setiap entri punya periode, peran, perusahaan, dan deskripsi ID/EN. Admin dapat menambah, menghapus, dan mengurutkan. Default tiga entri Lorem bila data kosong.
3. **Tipografi tetap:** judul dan kicker section tidak berubah. Font periode Experience dinaikkan sedikit dari label kecil menjadi `text-sm font-medium` (≈14px dari 12px).
4. Tidak mengubah Contact, Projects, footer, schema DB, atau route API di luar payload content JSON.

## Model data (content JSON profil)

- `techStack: Array<{ id: 'frontend'|'backend'|'architecture'|'infra'; label: {id,en}; items: string[] }>` — tepat empat baris, default empat baris kosong; item maksimal 8, panjang item maksimal 60.
- `experience: Array<{ id: string; period: {id,en}; role: {id,en}; company: {id,en}; description: {id,en} }>` — maksimal 12 entri, default `[]`; public memakai tiga entri Lorem bila kosong.
- `profileDraftSchema` dan `emptyProfileDraft` diperbarui; `profileFormSchema` mengikuti. Field ini tidak wajib untuk publish; fallback publik menangani kosong.
- Admin menyimpan content JSON lewat alur save/publish yang sudah ada; tidak perlu kolom/migrasi baru.

## Scope teknis

### Schema dan form

- `src/modules/profile/schemas.ts`: tambah `techStack`/`experience` (schema + default + tipe); pastikan JSON lama tanpa field tetap terbaca.
- `src/modules/profile/components/profile-admin-form.tsx`: tambah dua section baru.
- Buat `profile-tech-stack-fields.tsx`: empat fieldset kategori; label ID/EN (input teks) + items (textarea satu baris satu item; simpan sebagai `string[]`); placeholder `Lorem Ipsum`; maksimal 8 item; tampilkan error server.
- Buat `profile-experience-fields.tsx`: daftar entri dengan tombol Tambah/Hapus/Naik/Turun; field periode ID/EN, peran ID/EN, perusahaan ID/EN, deskripsi ID/EN (textarea). ID entri baru memakai `crypto.randomUUID()`. Batas 12 entri; tombol disabled sesuai batas; aksesibilitas label tombol.
- `profile-fields.tsx`/`profile-form.ts` boleh ditambah helper jika diperlukan; jangan mengubah field lama.
- Pesan admin baru untuk heading, bantuan item, tombol, dan label field; jangan edit `src/paraglide/` manual.

### Public

- `public-tech-stack-section.tsx`: terima `rows` dari profil; merge dengan fallback empat kategori (label `m.stack_category_*`, item Lorem saat ini) bila row/field kosong. Judul/kicker tetap.
- `public-experience-section.tsx`: terima `entries`; kosong → tiga fallback Lorem. Bila entri ada tetapi field kosong, fallback per field (periode/peran/perusahaan singkat, deskripsi paragraf). Judul/kicker tetap.
- Naikkan kelas periode Experience menjadi `text-sm font-medium` (atau setara ≈14px); jangan mengubah layout/garis.
- `public-profile.tsx`: teruskan `profile?.techStack` dan `profile?.experience`.
- Tidak ada perubahan kontak/proyek/footer.

### Tes dan bukti

- Admin: simpan/publish label + items Tech Stack; tambah/hapus/urutkan Experience; validasi panjang/maks; draft tidak bocor sebelum publish.
- Public: state kosong menampilkan 4 baris stack Lorem + 3 entri experience Lorem; state terbit menampilkan label/items/entri sintetis; periode computed `font-size` ≥14px; ID/EN/light-dark/320–1440 tanpa overflow.
- Pertahankan seluruh assertion Wave 10–23 (stack/experience section, contact, projects, footer, auth, SEO, media).
- Screenshot `.tools/state/wave-24/`: stack/experience empty/published pada 1440/768/390/320, ID/EN, light/dark.
- `docs/agents/wave-24-tukang-handoff.md` sesuai template.

## Kriteria penerimaan

- Tech Stack dari CMS: empat label/daftar item dapat diedit, item tambah/hapus/urutan; kosong → empat baris Lorem; tidak ada teks kosong.
- Experience dari CMS: entri dapat ditambah/hapus/diurutkan; field ID/EN; kosong → tiga entri Lorem; periode lebih besar dari sebelumnya.
- Admin save/publish membawa data; draft tidak bocor; validasi server berjalan; JSON lama tetap terbaca.
- Tidak ada perubahan schema DB/migrasi/route API, Contact, Projects, footer, atau CSS global.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` file yang diubah, `./scripts/rtk git diff --check`.
- `bun run check` lokal boleh tetap gagal hanya karena `.claude/settings.local.json`; laporkan aktual.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 24 pada branch codex/portfolio-rewrite (baseline commit ce5ed89; Wave 23 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, docs/agents/portfolio-cms-integration-plan.md, docs/agents/wave-23-handoff.md, dan docs/agents/wave-24-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, dan coding-standards.

Keputusan Andri:
1. Tech Stack: empat kategori tetap (frontend/backend/architecture/infra); label ID/EN dan daftar item editable; item satu per baris, maks 8; default empat baris Lorem.
2. Experience: daftar terurut, field periode/peran/perusahaan/deskripsi ID/EN; tambah/hapus/urutkan; maks 12; default tiga entri Lorem.
3. Judul/kicker section tetap. Font periode Experience naik sedikit ke text-sm font-medium (≈14px).
4. Tidak ada migrasi DB/route API baru; data disimpan di content JSON profil.

Implementasi:
- schemas.ts: tambah techStack (4 baris, label/items) dan experience (array entri) + emptyProfileDraft/profileFormSchema; JSON lama tetap valid.
- Admin: buat profile-tech-stack-fields.tsx (4 fieldset; label ID/EN + textarea items satu per baris; maks 8) dan profile-experience-fields.tsx (tambah/hapus/naik/turun; field ID/EN; maks 12; id crypto.randomUUID()); pasang di profile-admin-form.tsx; pesan admin baru.
- Public: public-tech-stack-section menerima rows dan merge fallback empat kategori Lorem; public-experience-section menerima entries dan merge fallback tiga entri Lorem; periode text-sm font-medium; public-profile meneruskan profile.techStack/experience.
- Tes: admin save/publish stack+experience, validasi, draft isolation; public default vs CMS values, font-size periode >=14px, 1440/768/390/320 ID/EN light/dark tanpa overflow; screenshot .tools/state/wave-24/.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-24-tukang-handoff.md sesuai template dengan bukti admin/public, screenshot, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

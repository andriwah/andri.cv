# Wave 24 Tukang Handoff — Tech Stack dan Experience dari CMS

Tanggal: 8 Desember 2026 · Branch: `codex/portfolio-rewrite`
Baseline: `ce5ed89` · HEAD saat pengerjaan: `cb937df` (commit rencana/handoff Wave 24; tidak menyentuh source Wave 24)

## Cakupan

- Tech Stack: empat kategori tetap (`frontend`, `backend`, `architecture`, `infra`); label ID/EN dan item editable; item satu per baris, maks 8. Kosong → empat baris Lorem.
- Experience: daftar terurut; periode/peran/perusahaan/deskripsi ID/EN; tambah/hapus/naik/turun; maks 12. Kosong → tiga entri Lorem.
- Judul/kicker section tidak berubah; periode Experience menjadi `text-sm font-medium` (≈14px).
- Data disimpan di content JSON profil. Tidak ada migrasi DB, kolom baru, atau route API baru.
- Contact/Projects/footer/schema DB tidak disentuh.

## Model data

| Field        | Bentuk                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `techStack`  | Tuple tepat empat baris: `{ id, label:{id,en}, items:string[] }`; item maks 8, panjang item maks 60. Default empat baris kosong. |
| `experience` | Array `{ id, period/role/company/description:{id,en} }`; maks 12. Default `[]`.                                                  |

`profileDraftSchema` memberi default agar JSON lama tanpa field tetap valid; `profileFormSchema` memakai field wajib untuk tipe form. `emptyProfileDraft` memuat `techStack` empat baris kosong dan `experience: []`.

## Perubahan

| Area              | File / perubahan                                                                                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Schema            | `src/modules/profile/schemas.ts`: schema/tipe `techStack`, `experience`, default, dan override form; JSON lama tetap terbaca.                                                                                                              |
| Admin Tech Stack  | `profile-tech-stack-fields.tsx` baru: empat fieldset, label ID/EN, textarea satu item per baris; helper `ProfileLinesInput` di `profile-fields.tsx` mempertahankan baris kosong saat mengetik lalu menyimpan item non-kosong; help maks 8. |
| Admin Experience  | `profile-experience-fields.tsx` baru: tambah/hapus/naik/turun, ID `crypto.randomUUID()`, field periode/peran/perusahaan/deskripsi ID/EN, batas 12, tombol disabled sesuai batas, label aksesibel.                                          |
| Form admin        | `profile-admin-form.tsx`: memasang kedua section setelah translation fields. `profile-form.ts`: helper nama field dinamis untuk path array.                                                                                                |
| Public Tech Stack | `public-tech-stack-section.tsx` menerima `rows`; merge per kategori dengan label `m.stack_category_*` dan item Lorem default; item CMS difilter/di-slice maks 8.                                                                           |
| Public Experience | `public-experience-section.tsx` menerima `entries`; kosong → tiga entri Lorem; per-field fallback Lorem; periode `text-sm font-medium` + `data-testid="experience-period"`; deskripsi satu paragraf dari field CMS.                        |
| Home              | `public-profile.tsx` meneruskan `profile?.techStack` dan `profile?.experience`.                                                                                                                                                            |
| Messages          | Tambah heading/help/tombol/label admin Tech Stack + Experience. Paritas **257/257**.                                                                                                                                                       |

## Bukti kriteria

| Kriteria                   | Bukti                                                                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Tech Stack dari CMS        | Tes API menyimpan label/items sintetis, publish, lalu Home menampilkan empat label dan item CMS (React/TypeScript/Node/Testing/Docker). |
| Fallback empat baris       | Matriks state kosong meng-assert empat label kategori default dan lima item Lorem per baris.                                            |
| Item maks 8                | PUT dengan 9 item menghasilkan 400 dengan field `techStack.0.items`.                                                                    |
| Experience dari CMS        | Tes API menyimpan entri sintetis, publish, Home menampilkan periode/peran/perusahaan/deskripsi CMS.                                     |
| Fallback tiga entri        | Matriks state kosong meng-assert tiga entri Lorem.                                                                                      |
| Maks 12                    | PUT dengan 13 entri menghasilkan 400 dengan field `experience`.                                                                         |
| Admin tambah/hapus/urutkan | Tes UI membuka admin, menambah entri, memindahkannya naik, menghapusnya, lalu memastikan entri awal tetap di posisi pertama.            |
| Draft isolation            | Setelah publish, perubahan label/peran draft tidak muncul di Home publik; preview admin menampilkan nilai draft.                        |
| Font periode ≥14px         | Matriks dan tes CMS mengukur `font-size` elemen periode ≥14px.                                                                          |
| Responsif                  | Matriks 1440/768/390/320 × ID/EN × light/dark tanpa overflow; screenshot lengkap.                                                       |
| JSON lama                  | Field baru memakai default schema; tes Wave 10 legacy tetap lulus.                                                                      |
| Tanpa migrasi/API baru     | Tidak ada file `drizzle/*` baru; route API tidak berubah; data lewat content JSON.                                                      |

## Pemeriksaan

| Perintah                                      | Hasil aktual                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| `bun run lint`                                | LULUS · exit 0                                                               |
| `bun run typecheck`                           | LULUS · exit 0                                                               |
| `bun run build`                               | LULUS · exit 0                                                               |
| `bun run test:api` (suite penuh) — 3 run      | **LULUS 39/39** ×3 · exit 0 · 2,5 / 2,6 / 2,6 menit                          |
| Tes Home isolated — 3 run                     | LULUS 1/1 ×3 · 15,5 / 15,9 / 16,0 detik (solo)                               |
| `bunx prettier --check` pada file yang diubah | LULUS · exit 0                                                               |
| `./scripts/rtk git diff --check`              | LULUS · exit 0                                                               |
| `bun run check`                               | GAGAL · exit 1 · hanya `.claude/settings.local.json` untracked/global-ignore |

`bun run check` gagal hanya karena `.claude/settings.local.json` milik tooling agen; file tersebut untracked dan diabaikan Git global. Konfigurasi repo tidak diubah.

## Revisi audit ulang — stabilitas tes Home

### Akar masalah

Kegagalan 38/39 berasal dari tes Home di `tests/api/project-order-delete.spec.ts:1114`, bukan dari fitur Wave 24. Tes tersebut memakai `page` fixture bersama dan mengambil beberapa `boundingBox()` viewport-relative secara terpisah (heading, description, grid, section, kartu, CTA). Jika scroll/navigasi berada pada state berbeda antar-pengambilan, koordinat tidak dapat dibandingkan: deskripsi bisa bernilai `y = -124` sementara heading bottom `1484`. Error context yang memperlihatkan admin preview menegaskan page/context tidak eksplisit diisolasi untuk Home publik. Satu run hijau tidak membuktikan determinisme.

### Perbaikan

- Tes sekarang membuat `browser.newContext()` + `newPage()` sendiri dan menutupnya di `finally`; tidak memakai page fixture bersama.
- Setiap navigasi Home diuji dengan `assertIsolatedHome`: URL harus `${isolatedServer.origin}/${locale}`, origin harus isolated server, path bukan `/admin`, dan tidak ada `.profile-preview-region`.
- Semua pengukuran layout diganti menjadi **satu** `#work` `evaluate` yang menghitung rect heading/description/heading-copy/grid/kartu/CTA/visual memakai `getBoundingClientRect` + `window.scrollY` (dokumen-relatif), termasuk line count, ukuran font, dan style deskripsi.
- Sebelum mengukur, scroll direset ke `0` dan dua `requestAnimationFrame` ditunggu; `document.fonts.ready` sudah ditunggu per tema.
- Tidak ada retry, timeout dinaikkan, assertion dilemahkan, atau perubahan fitur produksi.

### Hasil aktual revisi

| Run                                | Hasil                   |
| ---------------------------------- | ----------------------- |
| Tes Home solo 1                    | LULUS 1/1 · 15,5 detik  |
| Tes Home solo 2                    | LULUS 1/1 · 15,9 detik  |
| Tes Home solo 3                    | LULUS 1/1 · 16,0 detik  |
| Suite penuh 1                      | LULUS 39/39 · 2,5 menit |
| Suite penuh 2                      | LULUS 39/39 · 2,6 menit |
| Suite penuh 3                      | LULUS 39/39 · 2,6 menit |
| Konfirmasi solo setelah formatting | LULUS 1/1 · 16,3 detik  |

## Screenshot

- `.tools/state/wave-24/stack-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- `.tools/state/wave-24/experience-{empty,published}-{id,en}-{light,dark}-{1440,768,390,320}.png` (32 file).
- Diperiksa langsung: `stack-empty-en-dark-390.png` (empat baris default), `experience-published-id-light-1440.png` (dua entri CMS, periode lebih besar), serta seluruh matriks.

## Status akhir

- Hal yang masih terbuka: tidak ada dalam scope Wave 24.
- Branch: `codex/portfolio-rewrite`
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite [ahead 2]`; 11 file `M` (schema/form/messages/public sections/tes termasuk `tests/api/project-order-delete.spec.ts`), `?? src/modules/profile/components/profile-tech-stack-fields.tsx`, `?? src/modules/profile/components/profile-experience-fields.tsx`, `?? docs/agents/wave-24-tukang-handoff.md`, plus 6 SVG untracked milik Andri.
- `git diff --check`: LULUS · exit 0
- Siap untuk audit mandor. Tidak ada commit, push, atau deployment; pekerjaan berhenti di Wave 24.

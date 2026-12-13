# Audit Wave 20 — Contact CTA terpusat (Section 05)

Tanggal: 7 Desember 2026. Baseline `5413911`, HEAD dokumen `7a1b422`, branch `codex/portfolio-rewrite`. **Status: LULUS.**

## Spec Contact — lulus

- Contact Section `05` tampil terpusat: kicker `05` tanpa label, judul dua baris dengan tipografi `font-editorial-heavy` yang sama, subcopy, dan tombol pil Email/GitHub/LinkedIn/CV.
- Copy ID/EN sesuai keputusan; subcopy memilih varian email vs link-only dengan benar. Tombol hanya dirender untuk data yang tersedia; email `mailto:`, GitHub/LinkedIn `target="_blank" rel="noreferrer"`, CV memakai URL publik/preview.
- Sparse contact tidak merender section; preview admin menampilkan Contact; tautan/href, jumlah tombol, dan tipografi diuji.
- Screenshot `contact-published-*` 16 file di `.tools/state/wave-20/`; 1440 ID light, 390 EN dark, dan 320 ID light diperiksa langsung. Tidak ada overflow; tombol 2×2 pada 320 px.
- Tidak ada perubahan schema/CMS/API/CSS atau Section lain.

## Resolusi temuan

### [P1] Perubahan `public-navigation.tsx` — ditarik atas keputusan Andri

Re-audit sempat menandai perubahan `src/modules/profile/components/public-navigation.tsx` (menghapus `aria-label` dan teks `Menu`/`Tutup`) sebagai regresi di luar scope. Andri mengonfirmasi perubahan wording/tutup menu itu adalah **edit manual lokalnya**, bukan bagian Wave 20, dan tidak perlu diperbaiki. File tersebut tetap uncommitted dan **tidak termasuk commit Wave 20**.

Catatan teknis tetap berlaku: tombol menu mobile kini hanya berisi ikon `aria-hidden` sehingga tidak memiliki accessible name. Ini diterima sebagai perubahan manual Andri di luar Wave 20; bukan blocker dan tidak ada prompt revisi.

### [P3] Catatan handoff — dikoreksi

Catatan “pre-existing” pada handoff tukang diganti dengan status yang benar: perubahan navigation adalah edit manual Andri di luar Wave 20. Tidak ada dampak pada implementasi Contact.

## Standards dan gate

| Perintah                               | Hasil aktual                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `bun run lint`                         | Lulus, exit 0                                                                   |
| `bun run typecheck`                    | Lulus, exit 0                                                                   |
| `bun run build`                        | Lulus, exit 0                                                                   |
| `bun run test:api` (suite penuh)       | **Lulus 36/36**, exit 0 (2,3 menit)                                             |
| `bunx prettier --check` file perubahan | Lulus, exit 0                                                                   |
| `./scripts/rtk git diff --check`       | Lulus, exit 0                                                                   |
| `bun run check`                        | Gagal hanya karena `.claude/settings.local.json` untracked; file Wave 20 lulus. |

Paritas pesan ID/EN **235/235**. Tidak ada `any` manual atau secret pada diff. `bun run check` tidak mencerminkan masalah wave: file `.claude/settings.local.json` adalah tooling lokal yang untracked dan diabaikan Git global.

## Keputusan

Wave 20 **LULUS**. Mandor dapat men-stage copy Contact, komponen Contact, tes, handoff, dan audit Wave 20 lalu membuat commit lokal. `public-navigation.tsx` (edit manual Andri) dan enam SVG tetap tidak di-stage. Tidak ada push atau deployment.

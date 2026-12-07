# Audit Wave 20 — Contact CTA terpusat (Section 05)

Tanggal: 7 Desember 2026. Baseline `5413911`, HEAD dokumen `7a1b422`, branch `codex/portfolio-rewrite`. **Status: BELUM LULUS.**

## Spec Contact — lulus

- Contact Section `05` tampil terpusat: kicker `05` tanpa label, judul dua baris dengan tipografi `font-editorial-heavy` yang sama, subcopy, dan tombol pil Email/GitHub/LinkedIn/CV.
- Copy ID/EN sesuai keputusan; subcopy memilih varian email vs link-only dengan benar. Tombol hanya dirender untuk data yang tersedia; email `mailto:`, GitHub/LinkedIn `target="_blank" rel="noreferrer"`, CV memakai URL publik/preview.
- Sparse contact tidak merender section; preview admin menampilkan Contact; tautan/href, jumlah tombol, dan tipografi diuji.
- Screenshot `contact-published-*` 16 file di `.tools/state/wave-20/`; 1440 ID light, 390 EN dark, dan 320 ID light diperiksa langsung. Tidak ada overflow; tombol 2×2 pada 320 px.
- Tidak ada perubahan schema/CMS/API/CSS atau Section lain.

## Temuan

### [P1] Perubahan `public-navigation.tsx` di luar scope menghilangkan accessible name tombol menu

`src/modules/profile/components/public-navigation.tsx` berubah tanpa diminta oleh Wave 20: `aria-label` dan teks `Menu`/`Tutup` (termasuk `sr-only`) dihapus dari tombol menu mobile. Tombol kini hanya berisi SVG `aria-hidden`, sehingga **tidak punya accessible name** (WCAG 4.1.2 Name, Role, Value). Bukti SSR: tombol `aria-controls="public-navigation-id"` hanya memuat ikon `lucide-more-vertical` dengan `aria-hidden="true"`, tanpa teks atau `aria-label`.

Perubahan ini bukan bagian Wave 20 dan tidak diminta di handoff. Worktree bersih (selain 6 SVG) setelah commit Wave 19 `5413911` dan setelah commit dokumen Wave 20 `7a1b422`; perubahan muncul selama pengerjaan Wave 20. Tes navigasi yang ada memakai selector `button[aria-controls=...]`, jadi regresi ini tidak tertangkap suite.

**Perbaikan wajib:** kembalikan file itu ke HEAD (`git restore --source=HEAD -- src/modules/profile/components/public-navigation.tsx`), pastikan accessible name `Menu`/`Tutup menu` kembali, dan jangan sertakan file tersebut dalam commit Wave 20. Disarankan menambah assertion accessible-name pada tes navigasi agar regresi serupa tertangkap.

### [P3] Catatan handoff tidak akurat

`docs/agents/wave-20-tukang-handoff.md` menyebut perubahan navigation “sudah ada di worktree dan bukan bagian Wave 20”. Bukti Git menunjukkan worktree bersih setelah Wave 19 dan setelah commit dokumen Wave 20, sehingga catatan itu perlu dikoreksi; apa pun asal perubahannya, file tersebut harus dipisahkan dari Wave 20.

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

**BELUM LULUS** karena P1 di luar scope: tombol menu mobile kehilangan accessible name. Implementasi Contact Wave 20 sendiri sesuai spec dan gate. Mandor belum meng-commit pekerjaan Wave 20. Setelah navigation dikembalikan dan diverifikasi, wave dapat diaudit ulang.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi audit Wave 20 pada branch codex/portfolio-rewrite (baseline 5413911, HEAD dokumen 7a1b422). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/coding-standards.md, docs/agents/wave-20-handoff.md, dan docs/agents/wave-20-audit.md. Pertahankan seluruh pekerjaan Contact Wave 20.

1. Kembalikan src/modules/profile/components/public-navigation.tsx ke HEAD: jalankan `git restore --source=HEAD -- src/modules/profile/components/public-navigation.tsx`. Perubahan itu menghapus aria-label dan teks tombol menu mobile sehingga tombol kehilangan accessible name (WCAG 4.1.2) dan berada di luar scope Wave 20. Setelah restore, `git diff --name-only` tidak boleh memuat file tersebut.
2. Verifikasi tombol menu mobile kembali memiliki accessible name `Menu`/`Tutup menu` (ID/EN) serta teks/sr-only; jalankan tes navigasi Wave 10/11. Disarankan menambahkan assertion `toHaveAccessibleName` pada tes navigasi yang sudah ada agar regresi ini tertangkap.
3. Jangan mengubah pekerjaan Contact: section, copy, tombol, CV, tes, dan screenshot tetap.
4. Perbarui docs/agents/wave-20-tukang-handoff.md: koreksi klaim "pre-existing", catat revert navigation, hasil gate terbaru, dan git status.
5. Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Jangan commit, push, atau deploy; berhenti untuk audit ulang mandor.
```

# Audit Wave 24 — Tech Stack dan Experience dari CMS

Tanggal: 8 Desember 2026. Baseline `ce5ed89`, branch `codex/portfolio-rewrite`. **Status: BELUM LULUS** karena gate suite tidak deterministik; fitur Tech Stack/Experience sendiri sesuai spec.

## Spec — lulus

- Tech Stack: empat kategori tetap, label ID/EN + item dari CMS; item satu per baris, maksimal 8; kosong → empat baris Lorem. Admin menyimpan/mempublish; draft tidak bocor.
- Experience: daftar terurut; periode/peran/perusahaan/deskripsi ID/EN; tambah/hapus/naik/turun; maksimal 12; kosong → tiga entri Lorem. Font periode `text-sm font-medium` ≈14px.
- Publik membaca `profile.techStack`/`profile.experience`, fallback per field, dan seluruh section lain tetap. Screenshot 32 stack + 32 experience diperiksa; layout ID/EN/light-dark/320–1440 rapi.
- Tidak ada migrasi DB/route API baru; 6 SVG untracked tetap.

## Gate aktual

| Perintah                                     | Hasil aktual                                                   |
| -------------------------------------------- | -------------------------------------------------------------- |
| `bun run lint`                               | Lulus, exit 0                                                  |
| `bun run typecheck`                          | Lulus, exit 0                                                  |
| `bun run build`                              | Lulus, exit 0                                                  |
| `bun run test:api` penuh — run 1             | **GAGAL 38/39**, exit 1                                        |
| `bun run test:api` penuh — run 2             | Lulus 39/39, exit 0                                            |
| `bun run test:api ... -g "Home shows..."` 2× | Lulus 2/2                                                      |
| `bunx prettier --check` file perubahan       | Lulus, exit 0                                                  |
| `./scripts/rtk git diff --check`             | Lulus, exit 0                                                  |
| `bun run check`                              | Gagal hanya karena `.claude/settings.local.json` tooling lokal |

## Temuan

### [P2] `project-order-delete` Home layout tidak deterministik di suite penuh

Run suite penuh pertama gagal di `tests/api/project-order-delete.spec.ts:1114` pada tes “Home shows only published CMS projects, fills remaining slots, and links every card safely”:

```text
Expected: >= 1484.46875
Received:    -124.53125
```

`projectDescription.y` bernilai negatif sementara batas bawah heading positif, sehingga pengukuran `boundingBox` tidak berada pada kondisi scroll/state yang sama. Error context justru memperlihatkan halaman **admin preview/test owner**, padahal tes seharusnya mengukur Home publik hasil isolated server. Run penuh kedua lulus 39/39 dan tes yang sama lulus 2/2 saat dijalankan sendiri; ini membuktikan flake, bukan bukti stabil.

Penyebab yang harus diselidiki: page/context atau navigasi admin yang tertinggal, serta pengukuran layout viewport-relative (`boundingBox`) setelah scroll/iterasi viewport. Handoff mencatat flake serupa sebelumnya; perbaikan sebagian belum cukup.

## Keputusan

**BELUM LULUS.** Fitur Tech Stack/Experience dapat diaudit ulang setelah tes Home distabilkan. Mandor belum meng-commit source Wave 24. Tidak ada push/deployment.

## Re-audit 8 Desember 2026

Belum ada revisi yang dapat diaudit: `tests/api/project-order-delete.spec.ts` tidak berubah dari HEAD, dan handoff Wave 24 tidak memuat catatan perbaikan/root cause. Suite penuh pada run re-audit ini lulus **39/39**, tetapi kegagalan 38/39 pada run sebelumnya belum dijelaskan atau diperbaiki. Satu run hijau tidak menghapus nondeterminisme; gate tetap belum dapat dipercaya sampai tes Home distabilkan dan bukti tiga run diserahkan. Status tetap **BELUM LULUS**.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi audit Wave 24 pada branch codex/portfolio-rewrite. Pertahankan seluruh implementasi Tech Stack dan Experience CMS; fokus revisi pada stabilitas tes `tests/api/project-order-delete.spec.ts` tes "Home shows only published CMS projects, fills remaining slots, and links every card safely" (sekitar baris 979/layout 1114).

Bukti kegagalan: run suite penuh pertama gagal 38/39 dengan projectDescription.y = -124.53125 sementara heading bottom = 1484.46875; error context memperlihatkan halaman admin preview/test owner, padahal tes seharusnya mengukur Home publik dari isolated server. Run penuh kedua lulus 39/39 dan tes sendirian lulus 2/2, jadi ini flake.

1. Reproduksi dan diagnosis akar masalah: pastikan tes benar-benar memakai public Home isolated server (fresh context/page, assert URL dan tidak ada sesi admin/preview), periksa apakah page/context/navigasi dari tes lain tertinggal, dan pastikan scroll berada di posisi yang sama saat semua pengukuran.
2. Stabilkan pengukuran: reset scroll lalu hitung rect heading/description/kartu dalam satu evaluate DOM memakai getBoundingClientRect, atau scrollIntoView + ukur relatif; jangan membandingkan boundingBox viewport-relative yang bisa berubah karena scroll. Tunggu font/layout siap sebelum mengukur.
3. Jangan melemahkan assertion, menambah retry, atau menaikkan timeout untuk menutupi flake. Jangan mengubah fitur produksi kecuali ditemukan bug nyata; jelaskan jika ada.
4. Jalankan `bun run test:api` penuh tiga kali dan tes yang sama sendirian tiga kali; laporkan semua hasil aktual. Jalankan juga lint, typecheck, build, prettier file yang diubah, dan `./scripts/rtk git diff --check`.
5. Perbarui `docs/agents/wave-24-tukang-handoff.md` dengan akar masalah, perbaikan, dan hasil ketiga run. Jangan commit, push, atau deploy; berhenti untuk audit ulang mandor.
```

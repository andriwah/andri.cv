# Audit penghapusan blok jabatan saat ini dari Home

11 Desember 2026. Branch `codex/portfolio-rewrite`, baseline `5c896fd`. Status akhir **LULUS**.

## Audit ulang 11 Desember 2026

- **Spec:** Temuan intro About tertutup. [Assertion fallback](../../tests/api/profile.spec.ts#L768) sekarang menguji paragraf intro secara langsung. Paragraf kontribusi sendiri tidak bisa memenuhi assertion itu. Diff aplikasi tetap pada penghapusan dua baris di Hero dan About.
- **Standards:** Temuan duplikasi screenshot tertutup. [Helper lokal](../../tests/api/profile.spec.ts#L190) memusatkan ukuran viewport, pembuatan screenshot, dan reset ukuran. Empat panggilan efektif tetap menghasilkan delapan artefak dengan nama yang sama.

Mandor menjalankan ulang `bun run check`, `bun run lint`, `bun run typecheck`, `bun run build`, `git diff --check`, dan `bun run test:api tests/api/profile.spec.ts`. Seluruhnya lulus. Playwright lulus 7/7 dalam 1,5 menit. Delapan screenshot hasil pengulangan terverifikasi sesuai nama dan ukuran desktop/HP. Inspeksi visual pada audit awal memakai fixture sintetis. Suite penuh di luar tes profil tidak dijalankan ulang pada revisi ini.

Kedua temuan ditutup. Perubahan siap di-commit secara lokal.

## Audit awal

Status saat audit awal **BELUM LULUS**. Temuan dan prompt di bawah disimpan sebagai riwayat.

## Spec

Penghapusan sesuai mandat pada [handoff](./home-current-role-removal-handoff.md). Diff `PublicHome` menghapus blok jabatan dan perusahaan/periode dari Hero dan About. Preview profil memakai komponen yang sama. Headline, intro, kontribusi About, dan Experience masih dirender. Diff aplikasi terbatas pada komponen tersebut. Field CMS, API, dan schema penyimpanan tidak tersentuh. Tes membaca kembali ketiga nilai dari draft dan memeriksa absennya blok pada Home dan preview dalam ID dan EN dengan fixture terisi.

Saya memeriksa delapan screenshot dari [handoff tukang](./home-current-role-removal-tukang-handoff.md). Hero dan About terlihat tanpa blok tersebut dan entri Experience tetap tampak pada kedua bahasa dan ukuran. Bukti visual memakai fixture sintetis dengan gambar fallback.

**P3 — Pemeriksaan intro About masih bisa lolos jika intro hilang.** [Tes fallback](../../tests/api/profile.spec.ts#L784) sekarang mengulang assertion teks yang sama. Paragraf kontribusi sendiri bisa memenuhi keduanya. Kode render intro About masih benar. Arahkan assertion yang berubah ke paragraf intro About agar perlindungan regresinya sesuai mandat.

## Standards

**P3 — Duplikasi pengambilan screenshot perlu dirapikan sebelum commit.** Tes mengulang ukuran viewport, loop pengambilan, opsi full page, dan reset ukuran untuk [preview ID](../../tests/api/profile.spec.ts#L357), [preview EN](../../tests/api/profile.spec.ts#L408), dan [Home publik](../../tests/api/profile.spec.ts#L482). [Standar kode](./coding-standards.md#split-kode-clean-code-dan-optimasi) meminta duplikasi logika dihilangkan. Satukan mekanisme ini di satu helper lokal tes dan pertahankan delapan kombinasi serta nama artefak.

## Verifikasi mandor

| Pemeriksaan                                  | Hasil                                                             |
| -------------------------------------------- | ----------------------------------------------------------------- |
| `bun run check`                              | Lulus                                                             |
| `bun run lint`                               | Lulus                                                             |
| `bun run typecheck`                          | Lulus                                                             |
| `bun run build`                              | Lulus                                                             |
| `bun run test:api tests/api/profile.spec.ts` | Lulus 7/7 dalam 1,5 menit                                         |
| `git diff --check`                           | Lulus pada diff kode dan tes                                      |
| Inspeksi screenshot                          | Home dan preview, ID dan EN, desktop 1440 × 1000 dan HP 390 × 844 |

Commit menunggu revisi tes dan audit ulang.

### Prompt revisi siap kirim kepada coder/tukang

```text
Setup coder/tukang di branch codex/portfolio-rewrite. Baca AGENTS.md, skill coder-tukang, docs/agents/coding-standards.md, dan docs/agents/home-current-role-removal-audit.md.

Revisi hanya tests/api/profile.spec.ts dan handoff tukang. Satukan tiga loop screenshot ke satu helper lokal tes. Pertahankan screenshot Home publik dan preview dalam ID/EN pada desktop 1440 × 1000 dan HP 390 × 844, nama delapan artefak, serta kembalikan viewport untuk assertion berikutnya. Ganti assertion fallback About yang duplikat dengan assertion yang memeriksa intro About secara spesifik.

Jalankan bun run check, bun run lint, bun run typecheck, bun run build, bun run test:api tests/api/profile.spec.ts, dan git diff --check. Jalankan lint di luar waktu Playwright menulis hasil. Perbarui docs/agents/home-current-role-removal-tukang-handoff.md dengan hasil aktual. Berhenti untuk audit ulang. Jangan commit, push, atau deploy.
```

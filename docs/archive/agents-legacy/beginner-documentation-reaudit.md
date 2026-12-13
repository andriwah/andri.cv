# Audit ulang dokumentasi pemula

Tanggal: 5 Desember 2026. Branch: `codex/portfolio-rewrite`. Baseline: `35bf540`. Status: **BELUM LULUS**. Audit ini memeriksa worktree tukang yang belum di-commit terhadap [handoff](./beginner-documentation-handoff.md) dan [audit awal](./beginner-documentation-audit.md); status lulus Wave 9 dan Bruno sebelumnya tidak berubah.

## Spec

**Yang sudah memenuhi tujuan:** README memberi jalur baca, glosarium menjelaskan istilah dengan analogi dan file nyata, CONTEXT-MAP menelusuri request publik/admin, setup utama memakai `.env.example`, workflow memperagakan draft/preview/publish ID/EN, dan Bruno tetap manual. Contoh health `200`/`503` serta `{\"saved\":true}` cocok dengan route. Tautan lokal pada 15 Markdown berubah terselesaikan.

### P1 — Inventaris library tidak lagi lengkap

[docs/guides/libraries.md](../guides/libraries.md) menjelaskan kategori besar, tetapi beberapa paket `package.json` yang sebelumnya tercantum tidak disebut atau tidak dijelaskan: `class-variance-authority`, `cn`, `@tanstack/eslint-config`, empat `@types/*`, `@tailwindcss/vite`, dan `@vitejs/plugin-react`. Paket lain seperti `@base-ui/react`, `@tanstack/react-form`, `@inlang/paraglide-js`, `@playwright/test`, `better-auth`, `drizzle-orm`, dan `tailwindcss` hanya disebut dengan nama pendek; pemula tidak dapat mencocokkannya secara pasti dengan `package.json`. Ini melanggar kriteria handoff bahwa **semua paket/tool** tetap tercakup. Tambahkan tabel ringkas nama paket persis, peran, lokasi nyata, dan kapan relevan; kelompokkan agar panduan tidak kembali menjadi daftar jargon panjang.

### P1 — Blok restore gagal belum meninggalkan petunjuk cleanup yang cukup

[docs/runbooks/local-portfolio-backup-restore.md](../runbooks/local-portfolio-backup-restore.md) baris 18–33 meminta pembaca menjalankan blok utuh dalam satu terminal dan memasang `set -eu` pada shell aktif. Jika `pg_restore`, perbandingan, atau `test -d` gagal, shell interaktif dapat tertutup sebelum nama `SCRATCH_DB`/path scratch dicatat; baris 90 kemudian meminta pembaca mengidentifikasi sendiri nama acak itu untuk cleanup. Blok juga menaruh `restored-uploads` di dalam direktori backup, sehingga kegagalan meninggalkan salinan restore di paket backup. Perjelas prosedur yang aman untuk pemula: jalankan dalam subshell/script dengan output nama scratch sebelum aksi, pisahkan scratch dari folder arsip, siapkan pemeriksaan/cleanup pada gagal maupun sukses yang hanya menyasar artefak bernama tepat, dan jangan menghapus backup sumber. Tunjukkan cara melanjutkan setelah kegagalan tanpa mengandalkan variabel shell yang hilang. Jangan menjalankan restore data pribadi sebagai verifikasi dokumentasi.

### P2 — Contoh lokasi server function tidak tepat

[docs/guides/libraries.md](../guides/libraries.md) baris 17 menyebut `src/modules/projects/server/projects.server.ts` sebagai contoh “loader/server function TanStack”. File itu berisi operasi database; `createServerFn` untuk halaman proyek dibuat di `src/routes/projects.index.tsx` dan `src/routes/projects.$slug.tsx`. Bedakan server function/loader framework dari fungsi operasi server agar model mental FE–BE pemula tepat.

## Standards

- Perubahan terbatas pada Markdown/pelajaran skill; tidak ada kode aplikasi, migrasi, atau koleksi Bruno yang berubah. `.agents/skills/coder-tukang/LESSONS.md` berisi pelajaran yang relevan dengan handoff.
- Bahasa, analogi, rujukan file, dan pemisahan dev/test secara umum jelas. Arsip wave lama tidak ditulis ulang; master plan memberi status snapshot saat ini.
- Pemeriksaan mandor: `bun run check` **lulus**; `git diff --check` **lulus**; pemeriksaan tautan file/anchor lokal untuk 15 Markdown berubah **lulus (0 temuan)**. Contoh health dan save proyek dicek langsung terhadap route/test. Tidak menjalankan aplikasi, migrasi, Playwright, Bruno, atau backup/restore karena perubahan hanya dokumentasi.
- Handoff tukang mencatat gate yang sama dan batas verifikasinya. Klaim verifikasi runbook masih berupa parse shell dan penalaran statis; itu belum membuktikan blok aman saat salah satu command gagal.

## Keputusan

**Belum lulus; jangan commit worktree tukang.** Revisi tiga temuan di atas dan kirim ulang handoff/bukti. Mandor akan audit ulang, lalu commit lokal hanya jika Spec dan Standards lulus.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi dokumentasi pemula pada branch codex/portfolio-rewrite. Baca docs/agents/beginner-documentation-reaudit.md, handoff awal, dan skill coder-tukang. Jangan ubah source aplikasi, migrasi, data, atau koleksi Bruno; jangan commit/push/deploy.

1. Lengkapi docs/guides/libraries.md terhadap seluruh dependencies dan devDependencies di package.json. Tulis nama paket persis, alasan penggunaan, lokasi penerapan/konfigurasi, dan kapan pembaca memerlukannya; tetap mudah dibaca pemula. Perbaiki contoh loader/server function: createServerFn ada pada route halaman proyek, sedangkan projects.server.ts memuat operasi database.
2. Perbaiki docs/runbooks/local-portfolio-backup-restore.md supaya blok contoh tidak memasang set -eu pada shell aktif, nama database/root scratch dicatat sebelum aksi yang bisa gagal, scratch upload tidak berada di dalam folder backup, dan prosedur gagal/sukses membersihkan hanya artefak scratch yang tepat tanpa menghapus arsip atau database/upload dev. Jelaskan langkah pemulihan ketika command berhenti di tengah dan variabel shell sudah hilang. Jangan jalankan backup/restore data pribadi untuk verifikasi prosa.
3. Perbarui handoff tukang dengan bukti matriks paket package.json → dokumentasi dan analisis jalur gagal runbook. Jalankan bun run check, git diff --check, pemeriksaan tautan Markdown, dan bash -n untuk blok shell. Laporkan hasil aktual serta batas verifikasi. Serahkan diff tanpa commit untuk audit ulang mandor.
```

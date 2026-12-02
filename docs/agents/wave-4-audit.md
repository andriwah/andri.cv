# Audit Wave 4 — alur proyek editorial

Tanggal: 2 Desember 2026. Status akhir: **lulus setelah revisi; siap commit**. Pembanding: commit `ff13967`, [handoff Wave 4](./wave-4-handoff.md), [arsitektur](./portfolio-architecture.md), dan [standar kode](./coding-standards.md). Audit atas working tree; mandor tidak mengubah kode aplikasi.

## Audit akhir

Seluruh temuan penghalang di bawah sudah diselesaikan. Selama Save draft tertahan, input form, toolbar, dan Tiptap terkunci; Publish/Preview tidak dapat memakai snapshot lama. Tes browser menahan request PUT, memeriksa state terkunci, lalu membuktikan nilai layar dan draft tersimpan tetap cocok setelah respons. Snapshot `featured`, error per bahasa/field, respons HTTP 503 saat DB publik gagal, pemisahan komponen, dan type guard juga sudah terbukti.

Verifikasi akhir: `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, migrasi scratch test kosong dan ulang, serta `bun run test:api` (13/13) lulus. Keputusan: Wave 4 boleh di-commit oleh mandor. Bagian temuan dan prompt selanjutnya adalah riwayat audit saat revisi.

## Audit ulang kedua — temuan saat ini

Tiga temuan audit ulang pertama sudah diperbaiki: Publish/Preview dibatasi ketika ada perubahan belum disimpan, error publish per bahasa/field ditampilkan, dan halaman publik mengembalikan HTTP 503 aman saat database gagal. Tes HTTP sungguhan memakai server DB tidak tersedia. Migrasi scratch kosong dan ulang lulus. `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, dan `bun run test:api` (13/13) lulus.

**P1 — edit saat Save draft berlangsung dapat hilang dan membuat Publish menayangkan versi lama.** Pada `src/modules/projects/components/project-admin-editor.tsx`, field dan Tiptap tetap bisa diedit selama PUT Save draft. Ketika respons sukses, `form.reset(value)` mengembalikan form ke snapshot saat klik Save, lalu `setHasUnsavedChanges(false)` menandai bersih. Edit yang dibuat setelah klik Save tetapi sebelum respons hilang; tombol Publish dapat aktif untuk draft lama. Tes browser saat ini hanya mengubah field setelah Save selesai. Pilih salah satu: kunci seluruh input termasuk editor selama request, atau pertahankan edit yang terjadi saat request dan biarkan status unsaved tetap aktif. Uji dengan respons PUT yang sengaja ditunda.

Gunakan **prompt audit ulang kedua** di akhir dokumen; prompt sebelumnya disimpan sebagai riwayat.

## Audit ulang revisi

Empat temuan awal tentang snapshot `featured`, Zod/TanStack Form, pemisahan komponen, dan type guard telah diperbaiki. Query publik kini menangkap kegagalan DB, tetapi masih mengembalikan halaman unavailable dengan HTTP 200; status server perlu membedakannya dari halaman berhasil. Migrasi scratch kosong dan ulang lulus. `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, `git diff --check`, dan `bun run test:api` (12/12) lulus.

Temuan yang masih menghalangi:

1. **P1 — Publish mengabaikan perubahan form yang belum disimpan.** `ProjectAdminEditor.changePublication` langsung memanggil endpoint publish, yang membaca draft terakhir di DB. Setelah pemilik mengedit field di layar dan menekan Publish tanpa Save draft, konten lama terbit, tetapi UI menyatakan publish berhasil. Wajibkan simpan draft tervalidasi terlebih dahulu atau cegah publish/preview saat form masih kotor dengan penjelasan jelas; tes browser harus membuktikan apa yang terlihat di layar sama dengan yang terbit.
2. **P2 — UI membuang alasan publish gagal.** `changePublication` mengubah semua respons non-2xx menjadi pesan umum. Jika bahasa atau field wajib belum lengkap, pemilik tidak tahu apa yang perlu diperbaiki. Kembalikan pesan aman per field/bahasa dari operasi publish dan tampilkan pada editor. Uji browser saat konten Indonesia/Inggris belum lengkap.
3. **P2 — DB publik gagal tetap HTTP 200.** Server functions publik mengubah kegagalan query menjadi state unavailable, lalu me-render halaman biasa. Respons server tetap sukses walau konten tidak tersedia. Gunakan status 503 yang aman untuk kegagalan DB, pertahankan 404 untuk proyek tidak ditemukan, dan uji status HTTP serta tanpa kebocoran detail internal.

Temuan dan prompt pada bagian berikut adalah riwayat audit pertama. Gunakan **prompt audit ulang** di akhir dokumen untuk pekerjaan revisi saat ini.

## Spec

1. **P1 — perubahan draft bocor ke publik.** `saveProjectDraft` mengubah `projects.featured` saat menyimpan draft di `src/modules/projects/server/projects.server.ts`, sedangkan query daftar/detail publik membaca nilai yang sama. Pada proyek terbit, mengganti featured langsung terlihat sebelum publish ulang. Handoff mensyaratkan seluruh perubahan draft tetap privat sampai publish. Pisahkan featured draft dan snapshot terbit, lalu uji sebelum dan sesudah publish ulang pada daftar/detail publik.
2. **P2 — form proyek belum memakai validasi Zod di TanStack Form.** `ProjectAdmin` memakai TanStack Form tanpa validator Zod. Error validasi server juga belum mengidentifikasi field dan bahasa secara konsisten. Handoff meminta TanStack Form + Zod serta error per field yang dapat ditindaklanjuti. Tambahkan validasi form yang sesuai schema server dan tampilkan pesan di field terkait; server tetap menjadi sumber kebenaran.
3. Route preview mewarisi guard `AdminRoute` dan endpoint preview memeriksa sesi serta ID pemilik. Tidak ada temuan akses preview dari audit ini; tambah tes halaman preview anonim/nonpemilik untuk menjaga perilaku tersebut bila mengubah routing.

## Standards

1. **P2 — penanganan error server publik.** Server functions pada `src/routes/projects.index.tsx` dan `src/routes/projects.$slug.tsx` membaca database tanpa `try/catch` dan pemetaan error aman. Standar kode meminta penanganan pada batas DB/server. Bedakan proyek tidak ada (404) dari database gagal (respons aman, tanpa detail internal).
2. **P2 — tanggung jawab komponen admin bertumpuk.** `src/modules/projects/components/project-admin.tsx` memuat editor Tiptap, form, operasi create/save/publish, parser respons, dan daftar proyek dalam satu file sekitar 450 baris. Pisahkan menurut tanggung jawab yang nyata tanpa membangun lapisan generik.
3. **P3 — type guard respons daftar tidak lengkap.** Parser daftar menyatakan `translations` bertipe objek terstruktur setelah hanya memeriksa bahwa nilainya array; validasi setiap elemen sebelum dipakai. Tidak ditemukan `any` manual pada kode Wave 4 yang diperiksa.

## Verifikasi yang lulus

- `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, dan `git diff --check` lulus.
- `bun run test:api`: 11/11 tes lulus, termasuk alur proyek. Tes saat ini belum menegaskan isolasi nilai featured.
- Migrasi pada database scratch kosong dan pengulangan migrasi lulus melalui `scripts/database/verify-project-migrations.ts` dengan environment test lokal.

## Prompt revisi siap kirim untuk tukang

```text
Revisi Wave 4 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/wave-4-handoff.md, docs/agents/wave-4-audit.md, dan docs/agents/coding-standards.md. Jangan commit atau push; mandor akan audit ulang.

Perbaiki seluruh temuan penghalang:
1. Pisahkan nilai featured yang sedang diedit dari nilai featured yang telah terbit. Simpan draft tidak boleh mengubah daftar/detail publik. Publish/republish menyalin nilai featured secara atomik bersama kedua terjemahan. Tambahkan tes regresi yang membaca featured dari API/halaman publik sebelum dan sesudah republish.
2. Gunakan Zod bersama TanStack Form untuk memvalidasi field proyek di client. Tampilkan error per field dan bahasa; pertahankan validasi server dan kembalikan pesan aman yang menyebut field/bahasa ketika input invalid. Uji kasus field kosong/tidak valid tanpa menganggap pesan generik cukup.
3. Tangani kegagalan query DB pada server functions daftar/detail publik dengan try/catch di batas yang tepat, tanpa mengekspos error internal. Pertahankan status 404 untuk proyek yang tidak ada; bedakan kegagalan DB. Tambahkan tes relevan untuk respons aman bila DB gagal jika belum tercakup.
4. Pecah project-admin.tsx berdasarkan tanggung jawab nyata (editor, form/aksi proyek, daftar) dan perbaiki type guard respons daftar agar memvalidasi bentuk tiap translation. Jangan menambah abstraction layer generik.

Pertahankan otorisasi server dan route preview yang sudah benar. Tambahkan tes akses halaman preview untuk anonim dan nonpemilik bila refactor route. Jalankan ulang check, typecheck, lint, build, migrasi scratch test, test:api/E2E, dan git diff --check. Laporkan file berubah, bukti perbaikan, hasil tes, serta git diff/status. Jangan mulai media, SEO lengkap, atau motion.
```

## Prompt audit ulang siap kirim untuk tukang

```text
Revisi lanjutan Wave 4 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/wave-4-handoff.md, docs/agents/wave-4-audit.md, dan docs/agents/coding-standards.md. Jangan commit atau push; mandor akan audit ulang.

Perbaiki tiga temuan audit ulang tanpa mengulang pekerjaan yang sudah lulus:
1. Cegah tombol Publish (dan preview bila relevan) memakai draft DB lama ketika ada perubahan form belum disimpan. Pilih alur yang jelas: simpan draft tervalidasi lebih dulu, atau wajibkan Save draft sebelum Publish/Preview dengan indikator perubahan belum tersimpan. Setelah Save berhasil, state form harus dianggap bersih. Tambahkan tes browser: edit konten setelah save, tekan Publish, dan pastikan UI serta hasil publik konsisten.
2. Saat publish ditolak karena terjemahan/field wajib belum lengkap, tampilkan error aman yang menyebut bahasa dan field yang harus diperbaiki pada editor; jangan buang respons endpoint. Tambahkan tes browser untuk kasus ID dan EN tidak lengkap. Validasi server tetap wajib.
3. Ketika query DB halaman publik gagal, respons HTTP harus 503 dengan pesan aman, bukan 200. Pertahankan 404 untuk slug yang tidak ada. Tambahkan tes status respons dan pastikan detail DB tidak bocor.

Jalankan check, typecheck, lint, build, verifikasi migrasi scratch test, test:api/E2E, dan git diff --check. Laporkan diff/status, hasil tes, serta bukti tiga perbaikan. Jangan mulai media, SEO lengkap, atau motion.
```

## Prompt audit ulang kedua siap kirim untuk tukang

```text
Revisi lanjutan Wave 4 pada branch codex/portfolio-rewrite. Baca AGENTS.md, docs/agents/wave-4-handoff.md, docs/agents/wave-4-audit.md, dan docs/agents/coding-standards.md. Jangan commit atau push; mandor akan audit ulang.

Perbaiki satu temuan yang tersisa: saat Save draft masih menunggu respons PUT, pemilik dapat mengedit field/Tiptap. Respons sukses kini memanggil form.reset(value) dan setHasUnsavedChanges(false), sehingga edit baru tertimpa dan Publish dapat aktif untuk data lama. Pastikan semua input benar-benar terkunci selama penyimpanan, termasuk Tiptap, atau pertahankan edit baru dan status unsaved sampai disimpan lagi. UI harus memberi state saving yang jelas. Jangan tandai form bersih jika nilai di layar belum sama dengan yang tersimpan.

Tambahkan tes Playwright browser dengan respons Save yang ditunda: ubah form, mulai Save, coba edit lagi sebelum respons, lalu buktikan tidak ada input yang hilang dan Publish tidak bisa menerbitkan versi lebih lama dari yang terlihat di layar. Pastikan tes bukan hanya mengedit setelah Save selesai. Pertahankan perbaikan featured, error per field, serta HTTP 503 yang sudah lulus.

Jalankan check, typecheck, lint, build, verifikasi migrasi scratch test, test:api/E2E, dan git diff --check. Laporkan diff/status serta hasil tes. Jangan mulai media, SEO lengkap, atau motion.
```

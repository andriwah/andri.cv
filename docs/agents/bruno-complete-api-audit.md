# Audit koleksi Bruno lengkap

Status: **BELUM LULUS** · 5 Desember 2026. Baseline: `af0de12` pada branch `codex/portfolio-rewrite`. Audit mencakup seluruh file Bruno, panduan, dan handoff tukang yang belum di-commit.

## Spec

- Inventaris 26 request tersedia: 23 operasi API aplikasi dan tiga alur Better Auth. Struktur folder `Public`, `Auth`, dan `Admin` terbaca; environment hanya menyimpan URL loopback dan placeholder sintetis. Bruno UI/parse 26 request dan prompt Cancel dibuktikan oleh handoff tukang, belum diulang mandor lewat GUI.
- Panduan memuat startup, koneksi lokal, sesi, perbedaan owner, CRUD, dokumentasi dari source, HTML docs, Git, dan troubleshooting. Mutasi development diberi peringatan; Playwright tetap runner regresi.
- Ada kontrak respons dan sumber route yang tidak akurat sehingga koleksi belum layak menjadi dokumentasi API yang dipercaya.

## Standards dan pemeriksaan aktual

- `bun run check`: lulus. `git diff --check`: lulus. Ada 26 file request `.bru` (di luar `folder.bru` dan environment).
- Mandor menjalankan dev server lalu mengirim request read-only: health `200 {status:ok,database:connected}`, list proyek `id`/`en` `200 []`, dan private-check anonim `401 {error:unauthorized}`. Dev server dihentikan setelah pemeriksaan.
- Tidak ada source aplikasi yang diubah. Mandor tidak menjalankan request Bruno mutatif atau pengujian Playwright ulang; tukang melaporkan 27 tes Playwright lulus pada database/upload test. Hasil tes ini tidak membuktikan seluruh teks dokumentasi Bruno benar.

## Temuan yang memblokir

1. **P1 — Respons publish profil salah.** `api/bruno/Admin/Profile/Publish-profile.bru:19` menyebut sukses `200 {published:true}`, sedangkan `src/routes/api/admin/profile/publish.ts:19` mengirim `{success:true}`. Pengguna akan menafsirkan respons benar sebagai kegagalan. Perbaiki deskripsi dan periksa seluruh 26 request terhadap handler aktual, termasuk status/header/body error.
2. **P1 — Rujukan source dan contoh respons belum memenuhi kontrak dokumentasi.** Beberapa request menunjuk direktori atau route lain, bukan file handler tepat: misalnya `api/bruno/Admin/Projects/Publish-project.bru:21` menunjuk `src/routes/api/admin/projects` dan `api/bruno/Admin/Profile/Preview-profile-draft.bru:20` menunjuk `src/routes/api/admin/profile.ts`. `api/bruno/Admin/Projects/Create-project.bru:25` memberi `{id: UUID}`, yang bukan JSON valid; pola singkatan serupa muncul di banyak request. Handoff mewajibkan rujukan source relatif repo dan contoh respons yang benar. Cantumkan file route tepat per method dan setidaknya contoh respons sukses/error yang valid serta sintetis, atau nyatakan bentuk variabel secara jelas dengan schema/field table ketika biner/objek besar. Jangan mengarang field dari Better Auth; verifikasi versi terpasang.
3. **P2 — Kode error media list tidak cocok.** `api/bruno/Admin/Media/List-media.bru:20` menyebut `503` untuk kegagalan storage/database, sementara `src/routes/api/admin/media.ts` pada `getMedia` menangkap error dan memanggil `safeOperationError` tanpa status, menghasilkan `500`. Audit error setiap request lain untuk mencegah pola serupa.

## Perbaikan panduan yang perlu ikut revisi

- `docs/guides/bruno-local.md:28` mengatakan kedua terminal perlu dibiarkan menyala, padahal `bun run db:up` dan migrasi selesai lalu keluar; hanya terminal dev server yang perlu tetap berjalan. Perjelas langkah untuk pemula.
- `docs/guides/bruno-local.md:59` menyarankan server test terisolasi untuk percobaan mutasi Bruno, tetapi tidak menyediakan cara menjalankannya atau memilih environment Bruno yang mengarah ke server itu. Berikan prosedur yang benar-benar dapat diulang dan diverifikasi tanpa mengubah `andri_dev`, atau tandai eksplisit bahwa mutasi manual pada database test belum didukung dan arahkan ke Playwright. Jangan menawarkan langkah setengah jadi sebagai panduan A–Z.

## Keputusan audit

Belum lulus. Jangan commit/push perubahan tukang. Setelah revisi, mandor akan mengulang pemeriksaan kontrak, dokumentasi, keamanan, dan gate yang relevan; commit lokal hanya jika lulus.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi pekerjaan Bruno pada branch codex/portfolio-rewrite tanpa commit/push. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/bruno-complete-api-handoff.md, dan docs/agents/bruno-complete-api-audit.md. Perbaiki semua temuan aktif: respons POST /api/admin/profile/publish harus {success:true}; audit dan koreksi status/body/header error di seluruh 26 docs terhadap handler/modul/tes; ganti setiap rujukan source yang masih berupa direktori atau route keliru dengan file route tepat; tambahkan contoh respons sukses dan error yang valid/sintetis atau schema field jelas untuk respons dinamis/biner, tanpa menebak respons Better Auth. Koreksi dokumentasi GET /api/admin/media dari 503 menjadi 500 untuk error catch aktual. Perbaiki panduan startup (db:up/migrasi keluar, hanya dev server tetap hidup) dan prosedur mutasi: berikan langkah test server + Bruno environment yang sudah diverifikasi dan benar-benar terisolasi dari andri_dev, atau jelaskan bahwa mutasi manual test belum didukung dan arahkan ke Playwright. Pertahankan 26 request, placeholder aman, no secrets, dan jangan kirim mutasi ke andri_dev. Buka request yang berubah di Bruno, jalankan bun run check, git diff --check, pemeriksaan kelengkapan/rahasia dan smoke read-only yang relevan. Perbarui docs/agents/bruno-complete-api-tukang-handoff.md dengan matriks revisi dan bukti aktual. Berhenti untuk audit mandor; jangan commit, push, deploy, atau mengubah source API.
```

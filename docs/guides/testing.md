# Membuat dan menjalankan testing

## Apa yang sudah ada

`@playwright/test` dipakai untuk tes HTTP **dan** browser dalam `tests/api/*.spec.ts`. Nama folder `api` tidak berarti semua tes hanya API: `profile.spec.ts` dan beberapa file lain memakai `page`, viewport, dan screenshot. `tests/auth/local-database-target.test.ts` adalah tes skrip keamanan lokal yang dijalankan oleh wrapper. Playwright MCP berguna untuk inspeksi interaktif, tetapi bukti regresi berulang harus ada di file tes runner.

`playwright.config.ts` membuat empat server sendiri pada port 3000–3003: server utama memakai `andri_test`; sisanya menguji kasus database gagal dan SEO. `reuseExistingServer: false` berarti **hentikan dev server pribadi** sebelum menjalankan suite. Runner satu worker dan `fullyParallel: false` menjaga tes berbagi database test tetap deterministik. `scripts/auth/run-playwright.ts` memaksa `DATABASE_URL_DEV=DATABASE_URL_TEST` untuk proses tes, men-seed akun sintetis `andri_test`, memasang owner ID test hanya pada proses tes, menjalankan tes keamanan target DB, lalu Playwright. Jangan menjalankan `bunx playwright test` secara langsung untuk full suite karena melewati tahap seed/isolasi itu.

## Persiapan pertama

```bash
bun install --frozen-lockfile
bun run db:up
bun run db:migrate:test
bunx playwright install chromium
```

Pastikan `../portfolio-wave2.env` berisi `DATABASE_URL_TEST` yang menunjuk **andri_test** dan `UPLOAD_DIR_TEST` berbeda dari upload dev; lihat [setup env](local-a-to-z.md). Database test dapat diubah oleh suite. Jangan isi dengan data pribadi. Pastikan port 3000, 3001, 3002, 3003 bebas.

## Jalankan gate lengkap

```bash
bun run check
bun run typecheck
bun run lint
bun run build
bun run test:api
```

Jalankan `bun run db:verify:projects` untuk perubahan migrasi proyek dan `bun run db:verify:restore` untuk perubahan backup/storage. Keduanya memakai target test/scratch dan punya aturan tersendiri; lihat script sebelum memakai data lokal yang berharga. Untuk CI atau bug tertentu, simpan output/error dan nama test yang gagal, tanpa menyalin env/credential.

## Menambah tes API

1. Pilih file berdasarkan perilaku: `auth`, `health`, `projects`, `project-order-delete`, `profile`, `media`, `media-restart`, atau `seo`. Buat file baru jika domainnya baru.
2. Siapkan data **sintetis** dengan identitas unik; gunakan fixture `tests/fixtures/` bila dipakai bersama. Jangan memakai data portfolio asli atau ID hardcoded dari dev.
3. Gunakan `request` Playwright untuk memanggil endpoint pada `baseURL` config. Assert status, body yang aman, header cache/SEO bila relevan, dan efek pada pembacaan berikutnya. Contoh pola: `const response = await request.get('/api/health'); expect(response.status()).toBe(200)`.
4. Tes setidaknya happy path, input invalid, anonymous, non-owner, database gagal bila relevan, dan draft versus data terbit. Jangan hanya mengulang logika implementasi dalam assertion.
5. Cleanup data sintetis pada `finally` atau fixture teardown agar suite bisa diulang. Hindari menghapus data yang tidak dibuat tes.

## Menambah tes browser E2E

1. Pakai fixture `page` dan locator berbasis role/label seperti `getByRole`, `getByLabel`; hindari selector CSS rapuh kecuali struktur spesifik memang objek tes.
2. Jalankan alur pengguna: login → edit → simpan draft → preview → publish → halaman publik ID/EN. Periksa URL, teks, status/error, fokus dan akses layar kecil. Gunakan akun sintetis dari `tests/fixtures/auth-accounts.ts` dan runner yang mengatur `OWNER_USER_ID` test.
3. Untuk UI responsif, set viewport 1440, 390, dan 320 px bila fitur terdampak; periksa overflow horizontal serta target interaksi. Screenshot adalah bukti visual tambahan, bukan pengganti assertion perilaku.
4. Untuk proteksi privat, akses route dan endpoint sebagai anonymous/non-owner; periksa status/redirect serta tidak ada draft atau detail internal dalam HTML/JSON.
5. Bila tes memodifikasi profile global atau urutan proyek, simpan state test sebelumnya dan pulihkan di `finally` sesuai pola fixture yang sudah ada. Suite satu worker tetap memerlukan cleanup.

## Menjalankan subset

Wrapper `test:api` saat ini **tidak meneruskan argumen tambahan** ke Playwright. Cara aman untuk subset adalah menambah dukungan filter pada wrapper lewat pekerjaan tukang, atau menjalankan runner Playwright manual **hanya setelah** menyiapkan `andri_test`, seed, dan owner ID test yang benar. Jangan mengarahkan subset ke `andri_dev`. Untuk pekerjaan sehari-hari, jalankan `bun run test:api` lengkap sampai wrapper mendukung filter resmi.

## Playwright MCP dan audit visual

Plugin MCP dapat membuka halaman dan membantu mengecek layout, jaringan, console, serta state interaktif. Simpan temuan sebagai test Playwright ketika perilaku perlu dijaga. Folder `.playwright-mcp/` berisi log/snapshot/screenshot lokal yang diabaikan Git; jangan mengandalkannya sebagai satu-satunya dokumentasi tes. Folder `test-results/` dan `playwright-report/` juga artefak lokal. Hapus/arsipkan sesuai kebutuhan tanpa memasukkannya ke commit.

## Saat tes gagal

| Kegagalan                        | Periksa                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Server port in use               | Hentikan dev/preview di 3000–3003; config tidak reuse server.                                              |
| Auth seeding error               | Database test termigrasi; `DATABASE_URL_TEST` menuju `/andri_test`; kredensial cocok.                      |
| Browser executable missing       | `bunx playwright install chromium`; pada Linux pasang dependensi OS yang dilaporkan.                       |
| Media test mengganggu dev        | Pastikan `UPLOAD_DIR_TEST` terpisah dari DEV dan tidak menunjuk path yang sama melalui symlink.            |
| Tes lulus sendiri, gagal bersama | Periksa state global/test cleanup, urutan data, dan asumsi waktu; jangan sekadar menaikkan timeout.        |
| Screenshot berubah               | Periksa viewport, font, data sintetis, dan perubahan UI nyata; review visual sebelum memperbarui baseline. |

Untuk contoh nyata, mulai dari `tests/api/health.spec.ts` (HTTP), `tests/api/profile.spec.ts` (browser + API), dan `tests/api/auth.spec.ts` (akses privat).

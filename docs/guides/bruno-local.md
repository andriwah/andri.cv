# Bruno untuk API lokal

Koleksi request manual disimpan di [`api/bruno/`](../../api/bruno/). Playwright tetap menjadi runner tes otomatis; Bruno dipakai untuk mengirim request secara manual dan membaca dokumentasi endpoint.

## Jalankan aplikasi

Dari root repo, siapkan database lokal dan jalankan aplikasi:

```bash
bun run db:up
bun run db:migrate
bun run dev --host 127.0.0.1
```

Pastikan `http://127.0.0.1:3000/api/health` dapat dijangkau. Command Bun memuat `.env.local`; jangan menyalin credential, cookie, token, atau isi env ke request atau dokumentasi.

## Buka koleksi dan kirim health check

1. Jalankan Bruno dengan `flatpak run --user com.usebruno.Bruno`.
2. Dari layar awal pilih **Open Collection**, lalu pilih folder `api/bruno/` di repo.
3. Pada menu environment kanan atas pilih **Local**. Environment ini hanya menentukan `baseUrl` loopback `http://127.0.0.1:3000`.
4. Buka request **API health**, lalu tekan **Send**.
5. Hasil sehat adalah HTTP `200` dan JSON `{"status":"ok","database":"connected"}`. Status `503` dengan `database: unavailable` menandakan service database tidak tersedia; body tidak berisi detail koneksi.

## Auth dan pemeliharaan koleksi

Health adalah endpoint publik. Route privat `/api/admin/*` memerlukan sesi autentik owner yang dicek server. Koleksi ini tidak menyimpan akun owner, password, cookie, atau bearer token. Jika menambahkan request privat, dokumentasikan prasyarat login tanpa memasukkan sesi/credential ke Git; tetap uji otorisasi otomatis melalui Playwright.

Saat API berubah, baca route dan tes terkait terlebih dahulu, lalu perbarui request, pemeriksaan, dan dokumentasi Bruno agar mengikuti kontrak aktual. Jangan menebak endpoint atau response. Jalankan `bun run test:api` untuk regresi otomatis.

Koleksi menggunakan format native Bru (`bruno.json` dan file `.bru`) agar request/environment dapat ditinjau di Git sebagai teks. Panduan resmi Bruno: [membuat dan membuka koleksi](https://docs.usebruno.com/get-started/bruno-basics/create-a-collection), [variabel environment](https://docs.usebruno.com/variables/environment-variables), dan [tes response](https://docs.usebruno.com/testing/tests/introduction).

# Catatan implementasi Wave 7

Catatan ini melengkapi [handoff Wave 7](./wave-7-handoff.md) untuk keputusan storage slug, respons URL lama, serta bukti upgrade migrasi.

## Kepemilikan slug dan transaksi

- `saveProjectDraft` dan `publishProject` mengambil PostgreSQL transaction-level advisory lock `719403112` sebelum membaca kepemilikan slug. Lock global ini menyerialkan pemeriksaan draft, snapshot publikasi, serta penulisan riwayat melalui dua operasi aplikasi tersebut.
- Indeks unik `project_drafts(locale, slug)` mencegah dua draft mengklaim slug locale yang sama. Indeks unik `project_publications(locale, slug)` menjaga alamat snapshot tetap unik. Primary key `project_slug_history(locale, slug)` mencegah benturan pada riwayat; foreign key ke proyek menghapus histori ketika proyek dihapus.
- Tes API mengirim dua Save draft secara bersamaan untuk slug ID yang sama. Dengan lock transaksi, satu Save berhasil dan satu ditolak `409`; query database memastikan hanya ada satu pemilik draft. Publish paralel dengan slug sama tidak dapat disiapkan lewat endpoint normal karena indeks draft unik dan pemeriksaan slug sudah menolak benturan sebelum publish. Publish tetap mengambil lock yang sama dan memeriksa constraint publikasi/riwayat dalam transaksi.

## URL lama

- Halaman web proyek untuk slug terbit lama pada locale yang sama melakukan redirect `308` langsung ke slug kini.
- Endpoint JSON `/api/projects/:locale/:slug` hanya menerima slug publikasi kini. Slug lama mengembalikan `404`, konsisten dengan kebijakan endpoint API lama yang telah diuji pada Wave 4; endpoint tidak mengembalikan konten melalui alias.

## Upgrade database

`bun run db:verify:projects` membuat database scratch lokal, menjalankan migrasi `0000`–`0009`, menyisipkan proyek sintetis dengan publikasi ID/EN, lalu menjalankan migrasi `0010`. Verifier membandingkan kembali judul, ringkasan, slug, dan body; memastikan default metadata SEO kosong dan backfill histori ID/EN terisi; setelah itu menjalankan migrasi ulang dan memeriksa data yang sama lagi. Database development dan test yang sudah ada tidak digunakan sebagai scratch.

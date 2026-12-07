# Standar penulisan kode portfolio

Status: keputusan Andri, 2 Desember 2026. Berlaku untuk kode baru dan kode yang disentuh tukang pada wave berikutnya. Mandor mengaudit, tukang menerapkan.

## Fungsi dan gaya kerja

- Utamakan functional programming: fungsi kecil dengan input dan output jelas, data tidak dimutasi tanpa alasan, efek samping ditempatkan pada operasi server, database, filesystem, atau UI yang memang membutuhkannya.
- Tulis fungsi buatan aplikasi secara konsisten sebagai named arrow function: `const hitung = (nilai: number) => nilai * 2`. Untuk export, gunakan `export const hitung = ...`. Komponen React juga memakai pola ini. Pengecualian boleh dibuat jika framework, library, hoisting, atau kebutuhan teknis nyata mensyaratkan bentuk lain; jelaskan pada review.
- Nama fungsi menyatakan tindakan dan hasil. Pisahkan fungsi ketika satu fungsi menangani beberapa tanggung jawab, tetapi hindari helper satu baris yang hanya meneruskan pemanggilan tanpa memberi makna.
- Berikan tipe TypeScript yang jelas pada input dan hasil di batas modul/server; gunakan inferensi wajar untuk detail lokal. **Jangan mendefinisikan `any` secara manual**, termasuk `as any`, `any[]`, dan tipe parameter/hasil `any`. Definisikan tipe sesuai bentuk data sebenarnya; untuk nilai eksternal yang belum dipercaya, gunakan `unknown`, validasi Zod atau type guard, lalu sempitkan tipenya. Jangan memakai assertion paksa untuk menutupi tipe yang salah.
- File yang dibuat otomatis oleh generator framework tidak diedit manual. Jika generator menghasilkan `any`, catat sumbernya dan cari opsi generator yang resmi; jangan mengklaim kode buatan aplikasi bebas `any` dengan menyembunyikan kasus manual di file generated.
- Kelompokkan logika per fitur di `modules/` sesuai arsitektur. Ekstrak kode bersama setelah ada penggunaan nyata; jangan membangun abstraksi spekulatif.

## Error dan try/catch

- Gunakan `try/catch` pada batas operasi yang dapat gagal dan perlu ditangani: request eksternal, database, filesystem/upload, autentikasi, serta handler server yang harus mengubah error menjadi respons yang aman.
- Tangani error dengan tindakan yang jelas: kembalikan hasil/error bertipe, tampilkan pesan yang dapat dipahami, rollback/cleanup bila perlu, atau log konteks aman. Jangan memakai `catch` kosong atau sekadar `console.log` lalu menganggap operasi sukses.
- Fungsi perhitungan murni tidak perlu `try/catch`. Hindari membungkus setiap fungsi dengan `try/catch` jika hanya melempar error yang sama; biarkan batas penanganan yang tepat menangkapnya.
- Jangan mengekspos credential, SQL mentah, path server, atau detail internal lain ke respons publik. Pastikan error simpan/publish/upload tidak menghilangkan input pengguna atau menampilkan keberhasilan palsu.

## Split kode, clean code, dan optimasi

- Satu route terutama mengurus routing dan komposisi; aturan bisnis serta operasi data berada dekat modul pemiliknya. Komponen UI menangani presentasi dan interaksi lokal.
- File komponen induk hanya memuat komponen induk dan komposisinya. Komponen anak yang punya tanggung jawab atau tampilan sendiri dipisah ke file masing-masing; helper privat yang sangat kecil dan hanya bermakna di dalam induk boleh tetap di file induk dengan alasan yang jelas.
- Pisahkan file ketika tanggung jawabnya berbeda atau perubahan satu fitur mulai memaksa edit area tak terkait. Jangan memecah file hanya demi jumlah baris rendah.
- Hilangkan duplikasi logika, nama ambigu, kode mati, import tidak dipakai, dan konfigurasi sisa stack lama. Pertahankan interface modul kecil dan jelas.
- Optimasi berdasarkan masalah terukur: ukuran bundle, waktu render, query berlebih, dan gambar terlalu berat. Jangan menambah cache, store global, memoization, atau dependency hanya karena kemungkinan bottleneck.
- Format dan lint konsisten; perubahan harus lulus typecheck, lint, build, serta tes Playwright yang relevan.

## Kriteria audit per wave

Mandor memeriksa fungsi baru/diubah, penempatan `try/catch`, batas modul, duplikasi, ukuran dan tanggung jawab file, serta bukti pemeriksaan dari tukang. Temuan dibedakan antara pelanggaran aturan dan saran perbaikan. Jangan memaksa refactor file yang belum disentuh tanpa hubungan dengan scope wave.

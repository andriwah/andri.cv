# Arsitektur portfolio — arahan untuk tukang

Status: struktur folder disetujui Andri pada 1 Desember 2026. Dokumen ini adalah rencana implementasi, bukan catatan kode yang sudah dibangun.

## Keputusan dan scope

Gunakan TanStack Start dengan React, admin custom, PostgreSQL, Drizzle ORM, dan Drizzle Kit. Struktur mengelompokkan kode berdasarkan fitur melalui `modules/`. Acuan konten, fitur, keputusan testing, dan urutan motion berada di [brief portfolio](./portfolio-content-brief.md).

Mandor hanya menyusun Markdown. Tukang mengimplementasikan setelah spesifikasi yang diperlukan siap. Pertahankan tooling agent, dokumentasi, dan perubahan pengguna ketika mengganti aplikasi lama. Struktur ini tidak mengizinkan penghapusan massal repo.

## Struktur target

```text
public/                         # Aset publik statis bawaan situs
src/
├── routes/                     # Halaman, route layout, endpoint HTTP
├── modules/
│   ├── auth/                   # Login, sesi, pemeriksaan akses
│   ├── profile/                # Profil, pengalaman, pendidikan, current stack
│   ├── projects/               # Proyek, terjemahan, draft/publish
│   └── media/                  # Upload gambar dan CV
├── components/
│   └── ui/                     # Komponen dasar lintas modul
├── database/                   # Koneksi dan schema Drizzle; khusus server
├── integrations/               # Integrasi storage atau layanan eksternal
├── lib/                        # Utilitas bersama dengan tujuan spesifik
├── config/                     # Konfigurasi aplikasi; pisahkan publik/server
├── styles/                     # Theme, font, CSS global
├── assets/                     # Aset yang diproses saat build
├── router.tsx
└── start.ts
drizzle/                        # Migrasi SQL dan metadata Drizzle Kit
tests/
├── e2e/                        # Alur browser Playwright
├── api/                        # Tes endpoint dengan runner Playwright
└── fixtures/                   # Seed dan bantuan setup data uji
scripts/                        # Pertahankan wrapper tooling yang sudah ada
.github/
└── workflows/                  # CI saat dikonfigurasi
.env.example                    # Nama variabel dan contoh nonrahasia
AGENTS.md
README.md
```

Ini peta penempatan, bukan kewajiban membuat semua folder kosong. File konfigurasi framework, package manager, Playwright, dan hasil generator ditambahkan sesuai versi yang dipilih. Ikuti konvensi resmi TanStack Start untuk nama route serta file hasil generator; jangan memaksa layout yang merusak routing.

`docker-compose.yml` hanya ditambahkan jika PostgreSQL lokal melalui Docker dipilih. Dokumentasi arsitektur tetap di dokumen ini; jika nanti diperlukan `ARCHITECTURE.md` di root, cukup beri pengantar dan tautan ke sumber ini agar aturan tidak diduplikasi.

## Aturan penempatan kode

### Routes dan modul

Routes menyusun halaman, menghubungkan loader/action atau handler dengan modul, serta menangani kebutuhan routing. Logika bisnis seperti memilih versi publik proyek dan menerbitkan draft berada dalam modul pemiliknya.

Dashboard adalah halaman yang menyusun informasi dari modul, bukan modul penampung seluruh fitur admin. Editor proyek tetap berada di `modules/projects/`, walaupun ditampilkan pada route admin.

Contoh modul, dibuat sesuai kebutuhan:

```text
modules/projects/
├── components/                 # Daftar proyek dan editor
├── server/                     # Server functions dan logika publikasi
├── schemas.ts                  # Validasi input
└── types.ts                    # Tipe domain jika tidak cukup diinferensikan
```

Hooks, validasi, konstanta, tipe, dan error yang hanya digunakan satu modul tetap dekat modul tersebut. Schema validasi input berbeda dari schema tabel Drizzle; keduanya mempunyai tanggung jawab berbeda.

Modul lain menggunakan interface kecil yang jelas dari modul pemilik, bukan mengimpor detail internalnya. Hindari dependensi melingkar. Buat adapter saat ada kebutuhan integrasi nyata; jangan menambahkan lapisan repository/service generik hanya untuk meneruskan setiap pemanggilan Drizzle.

### Server dan browser

- Koneksi database, credential, query Drizzle, serta operasi storage privat hanya berjalan di server.
- Gunakan mekanisme pemisahan server/client yang didukung versi TanStack Start yang dipilih. Nama folder `server/` saja bukan jaminan kode tidak masuk bundle browser.
- Server functions menjadi pintu akses aplikasi ke operasi server. Endpoint HTTP eksplisit diletakkan dalam routes jika memang diperlukan; jangan menduplikasi semua server functions menjadi REST endpoint.
- Pemeriksaan otorisasi dan validasi dilakukan di server untuk setiap operasi privat. Proteksi route admin di browser hanya bagian pengalaman pengguna.
- Loader yang dapat berjalan saat navigasi client tidak boleh langsung mengimpor koneksi database. Hubungkan melalui mekanisme server framework.

### Kode bersama dan integrasi

`components/ui/` memuat elemen dasar yang benar-benar dipakai lintas modul. Komponen editorial khusus proyek tetap berada dalam modul proyek. Komponen layout visual bersama dapat berada di `components/` bila sudah diperlukan, sementara komposisi route layout tetap di routes.

`integrations/` memuat adapter layanan seperti storage. Modul media menangani aturan upload dan metadata, adapter menangani komunikasi dengan provider. Storage awal memakai filesystem lokal, kemudian disk persisten VPS; lihat keputusan lingkungan dan storage pada brief.

`lib/` hanya untuk utilitas bersama yang punya nama dan tujuan jelas. Jangan membuat sekaligus `utils/` dan `lib/` dengan tanggung jawab sama. Folder global `api/`, `hooks/`, `types/`, `schemas/`, `constants/`, `providers/`, `middlewares/`, dan `errors/` tidak dibuat secara spekulatif. Letakkan implementasi dekat pemiliknya, lalu ekstrak jika penggunaan lintas modul membenarkannya.

Upload admin tidak disimpan ke folder source atau `public/` aplikasi saat runtime. Gunakan adapter filesystem dengan root storage yang dikonfigurasi di server dan terpisah dari checkout/build. `public/` dan `src/assets/` untuk aset bawaan aplikasi.

## State

Mulai tanpa Zustand atau Redux dan tanpa folder `stores/`.

- Data konten persisten dan draft berada di PostgreSQL.
- Input form serta state dialog/tab yang bersifat lokal berada di state React dekat pemakai.
- Bahasa, filter, dan pagination yang perlu bertahan saat reload atau dibagikan direpresentasikan melalui URL sesuai desain routing nanti.
- Sesi dan hak akses diverifikasi di server.

Tambahkan global state hanya jika kebutuhan konkret muncul pada beberapa bagian aplikasi. TanStack Query juga tidak wajib dipasang semata-mata karena memakai TanStack Start; evaluasi bila kebutuhan cache dan sinkronisasi data client sudah jelas.

## Urutan kerja dan penerimaan

1. Petakan aplikasi lama, konten yang dipertahankan, tooling, dan perubahan pengguna sebelum rewrite. Selesai ketika daftar pertahankan/ganti jelas dan tidak menganggap seluruh repo sebagai disposable.
2. Finalkan keputusan yang masih terbuka: bahasa, autentikasi, storage, hosting, serta referensi visual. Rencana struktur ini tidak menetapkan pilihan tersebut secara tersirat.
3. Bangun fondasi mengikuti struktur target dan konvensi framework. Selesai ketika build/typecheck/lint berjalan dan pemisahan kode server dapat diverifikasi.
4. Implementasikan per fitur dengan mayoritas perubahan berada pada modul pemiliknya. Hubungkan route dan tambahkan tes Playwright yang relevan bersama fitur, bukan menunggu semua fitur selesai.
5. Verifikasi E2E/API sesuai brief. Tes menggunakan server dan database uji nyata untuk alur utama; MCP membantu inspeksi interaktif, runner menyimpan regresi yang dapat diulang.
6. Kerjakan motion hanya pada tahap terakhir setelah brief efek disepakati. State dasar focus, hover, loading, dan error tetap tersedia sejak awal.

Handoff tukang menyebutkan file berubah, perilaku yang tersedia, hasil pemeriksaan, dan keputusan yang belum terselesaikan. Jangan menyatakan struktur atau fitur telah terimplementasi hanya karena dokumen ini tersedia.


## Akses admin khusus pemilik

Admin hanya untuk Andri, tanpa registrasi publik. Modul auth menyediakan pemeriksaan sesi dan identitas pemilik yang digunakan seluruh operasi server privat. Aturan dan kriteria pengujian terperinci berada pada bagian keputusan akses CMS/admin di [brief portfolio](./portfolio-content-brief.md). Proteksi route browser maupun noindex tidak menggantikan pemeriksaan server.


## Tooling package manager

Gunakan Bun untuk scaffold, dependency, dan script pengembangan sesuai keputusan Andri. Simpan lockfile Bun dan samakan versi di CI. Runtime produksi ditetapkan setelah kompatibilitas hosting diverifikasi. Rincian migrasi dari pnpm dan kriteria setup berada pada bagian keputusan tooling Bun di [brief portfolio](./portfolio-content-brief.md).


## Library pendukung

Daftar library yang disetujui berada pada bagian library di [brief portfolio](./portfolio-content-brief.md). Implementasi menggunakan TanStack Form + Zod untuk form/validasi, Better Auth untuk autentikasi, Tiptap untuk narasi proyek, dan Paraglide untuk teks UI. shadcn/ui mendukung admin; halaman publik memakai Tailwind dan CSS custom. Metode login serta bahasa tetap keputusan terpisah.


## Lingkungan dan storage awal

Fokus implementasi di lokal; target hosting kemudian VPS milik Andri. Gunakan adapter filesystem pada integrations, metadata di PostgreSQL, serta direktori upload runtime yang diabaikan Git dan terpisah dari build. Rincian akses file privat/publik, pemindahan ke VPS, dan penerimaan ada pada bagian keputusan lingkungan dan storage di [brief portfolio](./portfolio-content-brief.md). Belum ada tugas provisioning atau deployment.

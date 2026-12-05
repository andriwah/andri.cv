# Rencana induk rewrite portfolio Andri

Status snapshot 5 Desember 2026: Wave 1–11 telah diimplementasikan dan lulus audit lokal ([audit Wave 9](./wave-9-audit.md); [audit Wave 10](./wave-10-audit.md); [audit Wave 11](./wave-11-audit.md)). Ini bukan persetujuan konten personal, motion, atau deployment. Keputusan aplikasi utama sudah berjalan di source; keputusan terbuka saat ini terutama persetujuan konten/aset dan rencana produksi. Dokumen ini mencatat keputusan dan sejarah implementasi, bukan izin untuk memperluas scope tanpa handoff.

## Tujuan

Bangun ulang portfolio Andri Wahyudi sebagai Software Engineer. Tampilkan profil, pekerjaan saat ini, pendidikan, current stack, proyek, dan artikel detail proyek. Situs publik memiliki dua bahasa. Admin custom hanya dapat diakses Andri untuk memperbarui isi. Gaya visual editorial/magazine dengan KAJO sebagai referensi yang sudah diperiksa; Rolling Stone dan Thrasher sebagai inspirasi verbal.

## Keputusan yang sudah disetujui

| Area                             | Keputusan                                                                   |
| -------------------------------- | --------------------------------------------------------------------------- |
| Framework                        | TanStack Start + React                                                      |
| Inisialisasi dan package manager | Bun, lockfile Bun di repo                                                   |
| Tampilan publik                  | Tailwind CSS + CSS custom                                                   |
| UI admin                         | shadcn/ui sesuai kebutuhan                                                  |
| Form dan validasi                | TanStack Form + Zod; validasi tetap di server                               |
| Editor proyek                    | Tiptap core + StarterKit                                                    |
| Database                         | PostgreSQL + Drizzle ORM + Drizzle Kit                                      |
| Autentikasi                      | Better Auth email/password; admin satu owner, signup publik ditutup         |
| State                            | Mulai tanpa Redux/Zustand; state lokal, URL, dan server sesuai pemilik data |
| Tes                              | Playwright untuk HTTP/browser; MCP untuk inspeksi interaktif bila tersedia  |
| Pengerjaan                       | Fokus lokal; target hosting VPS di kemudian hari                            |
| Media                            | Filesystem lokal, kemudian direktori persisten di VPS                       |
| Motion                           | Wave tersendiri setelah brief lanjutan Andri; tidak termasuk Wave 9         |

Fakta yang diberikan/terverifikasi dipakai sebagai bahan perencanaan, tetapi belum otomatis menjadi copy publik yang disetujui. Ringkasan fakta dan gap publikasi ada di [kesiapan konten](./portfolio-content-readiness.md). Migrasi logika nomor antrean pasien ke backend untuk alur umum, BPJS, dan VClaim tetap kandidat studi kasus setelah detail kontribusi serta izin publikasi jelas.

## Fitur versi pertama

- Publik: beranda editorial, daftar proyek, detail proyek, profil/pengalaman/pendidikan/current stack, kontak, pergantian bahasa, dan fondasi SEO.
- SEO: HTML publik yang terbaca crawler, metadata unik, canonical dan hreflang per bahasa, Open Graph, sitemap dan robots untuk konten terbit, serta noindex untuk admin/preview. Otorisasi server tetap melindungi data privat.
- Admin: login/logout pemilik, editor konten terstruktur, CRUD proyek, media/CV, dua bahasa, draft, preview privat, publish/unpublish, urutan proyek, dan metadata SEO dasar.
- Penyimpanan: PostgreSQL untuk konten dan metadata media; file upload di direktori runtime terpisah dari source/build. Draft dan media privat tidak disajikan sebagai static public.

## Urutan rencana awal dan implementasi historis

Rangkaian berikut mempertahankan milestone plan awal; pelaksanaannya kemudian dipecah menjadi Wave 1–9. Ini sejarah scope, bukan daftar keputusan yang masih terbuka. Periksa audit masing-masing wave melalui [indeks dokumen agen](./README.md) sebelum memakai hasilnya sebagai bukti.

1. Audit aplikasi lama dan tooling agent; catat apa yang dipertahankan sebelum rewrite. Simpan perubahan pengguna yang sudah ada.
2. Finalkan keputusan terbuka di bawah. Buat spesifikasi konten, desain, auth, bahasa, dan model publikasi yang dapat diuji.
3. Scaffold TanStack Start dengan Bun; siapkan struktur modul yang disetujui, PostgreSQL development/test, Drizzle, dan check build/typecheck/lint.
4. Buktikan satu alur vertikal: pemilik login → buat proyek → simpan draft → preview → publish → lihat di situs publik. Simpan tes Playwright untuk perilaku penting.
5. Bangun halaman publik dan admin dengan terjemahan, media, dan SEO. Konten personal yang tampil tetap memerlukan verifikasi dan persetujuan sesuai brief.
6. Wave 9: regresi akhir aplikasi lokal untuk Playwright E2E/API, akses privat, responsif, aksesibilitas, SEO, build lokal, dan pemulihan data.
7. Setelah brief lanjutan Andri, rencanakan motion sebagai wave tersendiri lalu uji ulang area yang terpengaruh.
8. Rencana VPS, provisioning, dan deployment dilakukan setelah aplikasi lokal siap dan diminta Andri.

## Keputusan dan bahan yang masih terbuka

Keputusan implementasi tidak lagi dianggap terbuka hanya karena pernah berstatus usulan pada saat plan pertama ditulis.

1. **Persetujuan konten:** copy hero/profil ID/EN, bahasa utama/fallback, proyek yang layak dipublikasikan, kontribusi pribadi, stack, hasil/izin publikasi dan tautan. Baca [kesiapan konten](./portfolio-content-readiness.md); jangan menganggap isi database dev sudah final.
2. **Aset dan kontak:** foto profil, screenshot proyek yang aman, CV PDF final, status kontak/tautan, pilihan nomor/WhatsApp, dan domain publik. Jangan menampilkan data yang belum diberi izin.
3. **Visual/motion:** arah visual dasar dan fondasi editorial sudah diterapkan dari brief; keputusan motion masih menunggu brief Andri. Referensi bukan izin menambah animasi sebelum wave terpisah.
4. **Operasional produksi:** target VPS pernah dipilih sebagai arah, tetapi ukuran server, domain/SSL, secret production, storage persisten, backup terjadwal, monitoring, migrasi/cutover, dan deployment belum dispesifikasikan. Wave 9 hanya mengesahkan regresi lokal.

## Dokumen pendukung

- [Indeks dokumen agen](./README.md): acuan saat ini, keputusan terbuka, dan arsip audit/wave.

- [Brief konten dan keputusan produk](./portfolio-content-brief.md): fakta Andri, copy draf, admin, library, testing, media, serta keputusan bertahap.
- [Arsitektur folder](./portfolio-architecture.md): penempatan routes/modul, kode server, state, dan migrasi.
- [Brief desain KAJO](./portfolio-design-brief.md): observasi Figma dan usulan adaptasi visual.
- [Audit tooling](./tooling-activation-handoff.md): status skill, RTK, TokenEconomizer, dan hook yang perlu diverifikasi tukang.
- [Standar penulisan kode](./coding-standards.md): functional programming, named arrow function, error handling, dan pemisahan kode.
- [Audit Wave 1](./wave-1-audit.md): temuan fondasi yang perlu direvisi sebelum wave berikutnya.
- [Audit Wave 2](./wave-2-audit.md): temuan isolasi database test dan arahan setup Playwright MCP.
- [Handoff Wave 3](./wave-3-handoff.md): login admin privat berbasis Better Auth, otorisasi pemilik, dan tes akses.
- [Audit Wave 3](./wave-3-audit.md): lulus setelah revisi; hasil pemeriksaan autentikasi admin.
- [Handoff Wave 4](./wave-4-handoff.md): alur vertikal proyek dua bahasa, draft, preview privat, dan publikasi.
- [Audit Wave 4](./wave-4-audit.md): lulus setelah revisi; hasil pemeriksaan alur publikasi proyek.
- [Handoff Wave 5](./wave-5-handoff.md): profil terstruktur dua bahasa, admin privat, dan beranda editorial responsif.
- [Audit Wave 5](./wave-5-audit.md): lulus setelah revisi konten, lokalisasi, isolasi tes, dan validasi admin.
- [Audit kesesuaian brief](./brief-gap-recheck-audit.md): perapian navigasi, bahasa, Tailwind, shadcn/ui, dan aksesibilitas lulus pada commit `dd2aeff`.
- [Handoff Wave 6](./wave-6-handoff.md): media lokal untuk sampul proyek dan CV PDF dengan akses draft/terbit yang terpisah.
- [Audit Wave 6](./wave-6-audit.md): lulus setelah perbaikan cache media, race upload, dan batas request; commit `94049f5`.
- [Handoff Wave 7](./wave-7-handoff.md): SEO publik dua bahasa, sitemap/robots, dan riwayat slug proyek dengan redirect aman.
- [Audit Wave 7](./wave-7-audit.md): lulus setelah verifikasi sitemap, upgrade database berisi publikasi, HTML awal privat, kontrak URL, dan redirect satu origin.
- [Handoff Wave 8](./wave-8-handoff.md): urutan dan hapus proyek, audit aksesibilitas/responsif/konten, serta verifikasi pemulihan data lokal sebelum motion.
- [Audit Wave 8](./wave-8-audit.md): lulus setelah isolasi restore transaksi, tes error-save deterministik, audit browser/aksesibilitas, dan verifikasi restore lokal.
- [Handoff Wave 9](./wave-9-handoff.md): regresi akhir aplikasi lokal; motion menunggu brief dan wave tersendiri.
- [Audit Wave 9](./wave-9-audit.md): lulus setelah inspeksi build preview detail/editor dua bahasa, perbaikan skip link, gate, dan cleanup scratch.
- [Handoff Wave 10](./wave-10-handoff.md): identitas CMS (logo teks/gambar, judul display, badge identitas di atas SVG peta, dua gambar Home), navigasi responsif, tema terang/gelap, dan indeks Jurnal kosong.
- [Audit Wave 10](./wave-10-audit.md): lulus setelah perbaikan fallback logo tema gelap, duplikasi `id`/kontras `MediaPicker`, tampilan error gambar Home duplikat, tipografi judul hero desktop, dan format handoff.
- [Handoff Wave 11](./wave-11-handoff.md): fallback visual editorial saat publikasi kosong, header tanpa divider dengan urutan CTA (`Mari Bicara` / `Let’s Talk`) → `ID/EN` → `ThemeToggle`, menu mengambang mobile, badge/peta rata tengah, dan grid gambar 4:8.
- [Audit Wave 11](./wave-11-audit.md): lulus setelah revisi grid 4:8, tipografi subheadline hero, pemindahan peta/badge mobile ke atas `#home-title` rata tengah responsif, gaya tautan CTA hover `→`, dan penghapusan garis divider header.

## Batas peran dan status

Mandor membuat keputusan dan Markdown, lalu mengaudit setiap wave. Tukang mengeksekusi kode dan menguji hasil. Andri telah memberi izin tetap kepada mandor untuk membuat commit lokal yang rapi setelah audit wave lulus; lihat [pola kerja mandor](./mandor-workflow.md). Mandor tidak memperbaiki kode sendiri. Dokumen ini merangkum keputusan yang ada; bagian terbuka tidak boleh dianggap sudah disetujui.

### Aturan commit per wave — disetujui 2 Desember 2026

1. Tukang menyerahkan diff/status, daftar file, dan bukti pemeriksaan. Mandor mengaudit terhadap spec serta [standar kode](./coding-standards.md).
2. Jika audit menemukan masalah, mandor menulis temuan untuk tukang. Belum ada commit. Tukang memperbaiki dan menyerahkan ulang untuk audit.
   Setiap audit yang memerlukan revisi langsung menyertakan prompt siap kirim untuk tukang, tanpa menunggu Andri meminta prompt lagi.
3. Setelah audit **lulus**, mandor memeriksa kembali diff dan status Git, memastikan tidak ada file rahasia, artefak runtime, atau perubahan di luar scope yang ikut. Mandor men-stage hanya file yang relevan dan membuat commit dengan pesan singkat yang mencerminkan hasil wave.
4. Jika satu wave memuat perubahan independen yang layak dipisah, mandor dapat membuat lebih dari satu commit yang masing-masing utuh dan dapat dijelaskan. Hindari memecah commit hanya berdasarkan tipe file.
5. Setelah commit, mandor memeriksa status Git dan melaporkan hash commit, ringkasan isi, serta pemeriksaan yang mendukung keputusan audit. Push dan PR bukan bagian otomatis dari aturan ini.

Wave 1 **lulus** menurut [audit Wave 1](./wave-1-audit.md) dan di-commit sebagai `2ac36e5`. Wave 2 **lulus** menurut [audit Wave 2](./wave-2-audit.md); commit dilakukan setelah pemeriksaan staged diff.

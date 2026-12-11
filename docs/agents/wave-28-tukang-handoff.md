# Handoff tukang — Wave 28, Lighthouse sebelum motion

Tanggal: 2026-12-11 · Branch: `codex/portfolio-rewrite` · Baseline: `d96ab64`.
Mandat: [Wave 28](./wave-28-handoff.md). Siap untuk audit mandor; tidak ada commit, push, deployment, atau motion.

## Perubahan dan keputusan

- `src/modules/profile/components/public-identity-map.tsx`: ukuran HTML `920 × 355` mengikuti viewBox SVG bawaan. Peta hero memakai `fetchPriority="high"`; compact tidak diberi prioritas tinggi. Untuk CMS yang rasionya berbeda, kotak responsif sengaja tetap 920:355 dan `object-contain` menjaga seluruh gambar terlihat, termasuk potret. Ini ukuran kotak presentasi, bukan klaim dimensi piksel asli CMS. Compact mempertahankan kotak 80 × 24 yang ada.
- `tests/api/profile.spec.ts`: assertion HTML awal untuk dimensi/prioritas, pemeriksaan gambar terdecode dan rasio kotak pada 1440/390 px, fixture CMS lanskap dan draft potret, screenshot, serta 404 untuk media draft melalui endpoint publik. Pemeriksaan draft/publication dan cleanup yang ada tetap dipakai.
- CSS/font/JavaScript/hydration tidak direstrukturisasi: baseline produksi sudah Performance 100 dengan median TBT 0 dan LCP sekitar 1,05 detik. Bukti tidak mendukung perubahan luas sebelum motion.

## Metode dan artefak

Semua artefak lokal ignored berada di `.tools/state/wave-28/`. Database scratch `wave28_preview` dibuat dari database test lokal, kemudian profil draft/publication di scratch dikosongkan. Development tidak dimutasi. Lighthouse mengukur Home fallback yang identik sebelum/sesudah (tanpa gambar CMS/personal), bukan konten akhir produksi. Fixture CMS sintetis untuk pemeriksaan tambahan baru dibuat setelah pengukuran selesai.

Build produksi dilayani Vite preview di loopback `http://127.0.0.1:4280/id`, indexing nonaktif. Lighthouse **13.8.0**, HeadlessChrome **159.0.0.0**, Linux, profil Chrome baru per invocation, tanpa ekstensi, storage/cache dingin default, tema terang, ID. Mobile memakai default simulated throttling (RTT 150 ms, 1638,4 Kbps, CPU 4×); desktop `--preset=desktop` (RTT 40 ms, 10240 Kbps, CPU 1×). Simulasi Lighthouse berarti angka metrik tidak sama dengan durasi mentah trace. Metode mengikuti [dokumentasi Lighthouse](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md).

- `measure.sh`: perintah pengukuran yang dapat diperiksa, enam invocation berurutan per kondisi.
- `before/` dan `after/`: masing-masing mobile/desktop run 1–3, `.report.html`, `.report.json`, `-0.trace.json`, dan `-0.devtoolslog.json`.
- `after-initial/`: batch awal sesudah yang tidak digunakan untuk median final karena sempat beririsan dengan verifikasi CLI. Batch `after/` diulang setelah semua tes selesai, tanpa browser/verification lain berjalan.
- `metrics.json`: metrik tiap run, median, URL akhir, versi dan throttling. Angka di bawah dibulatkan ke ms.
- `browser-inspection.json`, `dev-browser-inspection.json`: URL akhir, bahasa, canonical, noindex dan console, ID/EN × terang/gelap × 1440/390.
- `production-*.png`: screenshot build produksi; `map-{fallback,cms-landscape,preview-portrait}-{1440,390}.png`: bukti tes profil. `compact.html`: SSR compact dengan dimensi dan tanpa high priority.

## Median tiga run per perangkat

Semua 12 run berakhir di `http://127.0.0.1:4280/id`.

| Perangkat/kondisi | Performance / Accessibility / BP / SEO | FCP    | LCP     | TBT   | CLS | Speed Index |
| ----------------- | -------------------------------------- | ------ | ------- | ----- | --- | ----------- |
| Mobile sebelum    | 100 / 100 / 100 / 54                   | 904 ms | 1054 ms | 0 ms  | 0   | 904 ms      |
| Mobile sesudah    | 100 / 100 / 100 / 54                   | 903 ms | 1053 ms | 25 ms | 0   | 903 ms      |
| Desktop sebelum   | 100 / 100 / 100 / 54                   | 245 ms | 245 ms  | 0 ms  | 0   | 245 ms      |
| Desktop sesudah   | 100 / 100 / 100 / 54                   | 243 ms | 243 ms  | 0 ms  | 0   | 243 ms      |

Mobile LCP sebelum 1054–1055 ms, sesudah 1052–1053 ms; perubahannya sekitar 1 ms dan bukan peningkatan yang berarti. Mobile TBT sebelum `[0, 0, 12,923]`, sesudah `[25, 0, 69,461]` ms: median naik 25 ms. Ini regresi hasil lokal yang tetap dalam skor 100; tidak membuktikan hubungan kausal dengan tiga atribut gambar dan satu utility CSS. Run sesudah ke-3 menampilkan long tasks sintetis terutama `Unattributable`/dokumen, sedangkan task bundle utama sekitar 54 ms versus 56 ms sebelumnya. Variasi scheduler/GC dan simulasi masih mungkin; tidak mengklaim TBT membaik. Desktop LCP sebelum 243–267 ms, sesudah 242–244 ms, dengan TBT/CLS tetap 0.

## Diagnosis setiap temuan

| Temuan                                         | Status dan bukti                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modul dev, minifikasi, transfer sekitar 15 MiB | Khusus baseline dev lama. Build baseline mobile run 2 mentransfer 296747 byte total, sesudah 296905 byte. Aset terbesar JS entry sekitar 153 KB transfer, font 61,7 KB, HTML 34,8 KB. Tidak ada `/@vite` atau `/src/styles.css` dalam daftar network build.                                                                                                         |
| Peta LCP tanpa dimensi                         | Tertutup: `unsized-images` berubah dari gagal menjadi lulus. Dimensi tersedia dalam HTML awal, termasuk React image preload otomatis.                                                                                                                                                                                                                               |
| Prioritas LCP                                  | Tertutup: audit `lcp-discovery-insight` mobile berubah gagal → lulus; network peta Low → High, tepat satu request peta, tanpa preload manual ganda. Compact tidak diberi high priority.                                                                                                                                                                             |
| CMS potret/lanskap dan preview                 | Tes rasio kotak/contain lulus pada desktop/HP; draft privat tetap 404 di endpoint publik. Screenshot memperlihatkan letterboxing yang disengaja untuk potret.                                                                                                                                                                                                       |
| CSS/font blocking                              | Terukur tetapi tidak memerlukan perubahan tambahan pada wave ini. CSS sekitar 10,9 KB transfer, estimasi penghematan baseline mobile run 2 sekitar 150 ms; rantai dokumen → CSS → TTF sekitar 105 ms pada trace tanpa throttle. Font memakai swap, audit font-display lulus, LCP mobile adalah peta, CLS 0. Font proyek di bawah lipatan tidak diberi preload baru. |
| JS/hydration/reflow/long tasks                 | Baseline main thread run 2 sekitar 691 ms, sesudah 805 ms; median TBT tetap rendah (regresi 25 ms di atas). JS tidak terpakai sekitar 80 KiB masih menjadi peluang terbuka, estimasi penghematan metrik 0 ms. Tidak ada alasan terukur untuk cache/store/dependency baru.                                                                                           |
| `bis_skin_checked` / `installHook.js`          | Tidak direproduksi pada browser bersih dev dan build, ID/EN, kedua tema dan viewport. Console/page errors kosong. Tidak menambah suppression hydration. Temuan awal konsisten dengan ekstensi.                                                                                                                                                                      |
| Redirect `/id` → `/`                           | Tidak direproduksi. Request HTTP 200 tanpa redirect dan URL browser tetap `/id` sesudah hydration, lang `id`; EN tetap `/en`, lang `en`. Router memakai rewrite input deLocalizeUrl/output localizeUrl, sehingga route internal `/` tidak berarti redirect URL browser.                                                                                             |
| SEO 54 lokal                                   | Konfigurasi disengaja: robots/meta noindex dan Home fallback tanpa description/canonical. Snapshot terbit dan indexing aktif hanya diuji pada proses test terisolasi oleh `seo.spec.ts`; tidak mengaktifkan indexing lokal untuk memperbaiki skor.                                                                                                                  |
| Kompresi dokumen                               | Masih terbuka sebagai transport deployment: HTML SSR preview tidak dikompresi, estimasi sekitar 23 KiB. Aset statis sudah terkompresi di preview. Reverse proxy produksi dan transport publik belum diverifikasi; tidak ada deployment wave ini.                                                                                                                    |

## Pemeriksaan aktual

| Perintah                                                           | Hasil                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                                                    | Lulus, exit 0.                                                                                                            |
| `bun run lint`                                                     | Lulus, exit 0; selesai sebelum Playwright.                                                                                |
| `bun run typecheck`                                                | Lulus, exit 0.                                                                                                            |
| `bun run build`                                                    | Lulus, exit 0, baseline dan sesudah.                                                                                      |
| `bun run test:api tests/api/profile.spec.ts tests/api/seo.spec.ts` | Lulus 9/9, exit 0, 1,6 menit; meliputi indexing aktif terisolasi, noindex privat, canonical dan redirect snapshot terbit. |
| `git diff --check`                                                 | Lulus, exit 0.                                                                                                            |
| Lighthouse before/after                                            | Masing-masing 6 run selesai exit 0; HTML/JSON/trace disimpan.                                                             |
| Script inspeksi browser build/dev dan compact SSR                  | Lulus, exit 0.                                                                                                            |

## Batas bukti dan status

Pemeriksaan tambahan `verify-production.ts` lulus pada build produksi: CMS lanskap 160 × 60 dan preview privat potret 60 × 160 terdecode dalam kotak proporsional pada 1440/390 px, console bersih. Akses anonim menghasilkan 404 untuk draft melalui endpoint publik, 401 untuk media privat, dan 307 untuk halaman preview. Bukti terstruktur di `production-media-checks.json`. Percobaan harness pertama salah mengharapkan redirect 302; setelah diperbaiki mengikuti respons aktual 307, pemeriksaan diulang dan lulus. Tidak ada perubahan aplikasi akibat kesalahan harness tersebut.

Preview port 4280 dihentikan. `cleanup.ts` berhasil menghapus database `wave28_preview` dan upload root scratch; artefak laporan, trace, dan screenshot dipertahankan.

Skor ini membuktikan build lokal pada fixture fallback, bukan SLA atau Core Web Vitals lapangan pada konten final. Konten CMS besar, perangkat fisik, jaringan publik, VPS/TLS/reverse proxy dan kompresi SSR produksi tetap perlu pengukuran setelah lingkungan tersedia. Perbaikan peta berlaku juga pada fixture CMS, tetapi median Lighthouse CMS tidak diukur terpisah.

Working tree memuat perubahan komponen peta dan tes profil, serta handoff Wave 28 mandor yang sudah untracked sejak awal dan laporan tukang ini. File generated tidak diedit manual. Siap untuk audit mandor dengan peluang transport/JS dan variasi TBT yang dicatat di atas.

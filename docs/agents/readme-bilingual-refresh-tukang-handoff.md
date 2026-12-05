# Handoff tukang — README bilingual refresh

Tanggal: 5 Desember 2026 · Branch: `codex/portfolio-rewrite`
Mandat sumber: [audit README bilingual putaran pertama](readme-bilingual-refresh-audit.md) · [handoff README bilingual](readme-bilingual-refresh-handoff.md)

## Cakupan

- Menyelesaikan empat temuan copy pada audit README: identitas website di pembuka ID/EN, kalimat prasyarat utuh, paragraf Inggris yang natural, dan penjelasan kondisi database baru dalam dua bahasa.
- Mempertahankan README sebagai pintu masuk proyek yang ringkas, setara dalam dua bahasa, dan akurat tentang CMS serta quick start.
- Tidak mengubah source aplikasi, konten database, konfigurasi, atau environment. Tidak commit, push, maupun deploy.

## Perubahan

| File                                                     | Perubahan dan alasan                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`README.md`](../../README.md)                           | Memperjelas identitas sebagai web portofolio pribadi; merapikan prasyarat; memoles copy Inggris; dan menyatakan dalam kedua bahasa bahwa halaman publik pada database baru belum berisi konten sampai ada publikasi lewat CMS. Tetap mempertahankan stack, quick start aman, serta tautan panduan. |
| `docs/agents/readme-bilingual-refresh-tukang-handoff.md` | Mencatat penutupan temuan audit, alasan copy, hasil pemeriksaan terbaru, dan status untuk audit mandor.                                                                                                                                                                                            |

## Bukti kriteria

| Kriteria                                                         | Bukti                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pembuka menyebut identitas website dalam dua bahasa              | Kalimat pertama menyebut “web portofolio pribadi saya” dan “my personal portfolio website”; konteks pekerjaan tetap generik dan mengikuti narasi yang disetujui.                                                                                                                                                               |
| Prasyarat berupa dua kalimat lengkap dan setara                  | README menyebut Bun 1.4.4, Node.js 22+, serta Docker Compose dalam kalimat Indonesia dan Inggris yang utuh.                                                                                                                                                                                                                    |
| Copy Inggris natural, sepadan, dan tidak mengklaim konten terbit | Narasi Inggris menyebut satu profile, detail proyek, CMS privat, private preview, dan publish saat siap. Kemampuan dijelaskan sebagai dukungan situs, bukan klaim bahwa konten sudah tayang.                                                                                                                                   |
| Database baru dijelaskan dalam dua bahasa                        | Setelah langkah quick start, README menyatakan bahwa halaman publik belum menampilkan konten sampai diterbitkan melalui CMS.                                                                                                                                                                                                   |
| Stack dan quick start cocok dengan repo                          | Grup stack dicocokkan dengan `package.json`, `vite.config.ts`, dan `docs/guides/libraries.md`. Perintah, versi prasyarat, `.env.example`, Compose, dan provisioning owner diperiksa terhadap `package.json` serta [panduan lokal](../guides/local-a-to-z.md). Pembuatan env melewati file yang ada dan menetapkan mode `0600`. |
| Tautan dokumentasi valid                                         | Pemeriksa Markdown lokal memeriksa tautan pada README dan handoff, termasuk file dan anchor; hasil akhir dicatat di bawah.                                                                                                                                                                                                     |

## Pemeriksaan

| Perintah                                                                                 | Hasil aktual                                                                                                                                                              |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bunx prettier --write README.md docs/agents/readme-bilingual-refresh-tukang-handoff.md` | LULUS · exit `0` · kedua file diformat.                                                                                                                                   |
| `bun run check`                                                                          | LULUS · exit `0` · `All matched files use Prettier code style!`                                                                                                           |
| `git diff --check`                                                                       | LULUS · exit `0` · tidak ada whitespace error.                                                                                                                            |
| Pemeriksa tautan Markdown lokal (Python inline)                                          | LULUS · exit `0` · 15 tautan README dan handoff menuju file/anchor yang ada.                                                                                              |
| Pemeriksa command/config lokal (Node inline)                                             | LULUS · exit `0` · `db:up`, `db:migrate`, `dev`, dan `auth:provision-owner` ada di `package.json`; Bun/Node, `bun.lock`, Compose, `.env.example`, dan prosedur env cocok. |
| Typecheck, lint, build, database, dan Playwright                                         | TIDAK DIJALANKAN · revisi hanya menyentuh dokumentasi dan pemeriksaan aplikasi tidak diminta.                                                                             |

## Keputusan teknis

- Copy mengikuti empat temuan audit. Pembuka langsung menyatakan jenis situs; paragraf Inggris memakai konstruksi alami dan satu profil; prasyarat menggunakan dua kalimat lengkap; kondisi database baru dijelaskan tanpa menyiratkan bahwa konten contoh tersedia.
- README membagi pembuatan `.env.local` dan perintah menjalankan app agar placeholder dapat diisi sebelum database dimulai.
- `auth:provision-owner` tetap dijelaskan sebagai langkah opsional untuk CMS pada database baru. Detail prompt dan penyimpanan `OWNER_USER_ID` tetap berada di panduan A–Z.
- Tidak ada penyimpangan dari scope.

## Screenshot

- Desktop: tidak diminta.
- Mobile: tidak diminta.

## Status akhir

- Hal yang masih terbuka: audit ulang mandor.
- Branch: `codex/portfolio-rewrite`.
- `git status --short --branch`: `## codex/portfolio-rewrite...origin/codex/portfolio-rewrite`; `M README.md`; `?? docs/agents/readme-bilingual-refresh-audit.md`; `?? docs/agents/readme-bilingual-refresh-tukang-handoff.md`.
- `git diff --check`: LULUS · exit `0`.
- Siap untuk audit mandor. Tidak commit, push, atau deploy.

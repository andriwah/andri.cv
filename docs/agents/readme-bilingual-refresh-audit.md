# Audit README bilingual — putaran pertama

Tanggal: 5 Desember 2026. Branch: `codex/portfolio-rewrite`. Baseline: `60bd8c0`. Status: **BELUM LULUS** untuk kualitas editorial yang diminta Andri. Scope yang diperiksa: `README.md` dan [handoff tukang](./readme-bilingual-refresh-tukang-handoff.md), dibandingkan dengan [brief mandor](./readme-bilingual-refresh-handoff.md).

## Spec

- Struktur dasar sesuai: judul `andri.cv`, dua bahasa, CMS privat, ringkasan fitur/stack, quick start, dan tautan dokumentasi. Tidak ada data pribadi, klaim proyek terbit, domain demo, atau histori wave.
- **P1 — Identitas dokumen belum dinyatakan langsung.** [README.md](../../README.md) baris 5 dan 18 memakai “ruang untuk mengenal pekerjaan saya” / “a place to explore my work”, tetapi Andri secara khusus meminta deskripsi yang mengatakan bahwa proyek ini adalah **web portfolio pribadi**. Pembaca baru harus tahu ini dalam kalimat pertama kedua bahasa, sebelum membaca fitur atau stack. Perbaiki pembuka menjadi narasi personal yang tetap singkat dan tidak terdengar seperti slogan generik.
- **P1 — Copy bilingual pada prasyarat belum rapi.** [README.md](../../README.md) baris 39 mencampur fragmen terjemahan dalam satu kalimat: “Node.js 22 atau lebih baru · Node.js 22 or newer, dan Docker Compose · and Docker Compose.” Ini sulit dipindai dan terdengar seperti terjemahan mesin. Tulis satu kalimat Indonesia dan satu kalimat Inggris yang utuh, atau dua bullet yang paralel.
- **P2 — Poles konsistensi bahasa Inggris.** [README.md](../../README.md) baris 20–26 memakai “Profile and project content is available ... reviewed in preview” yang terdengar kaku, serta “Profiles” jamak padahal narasi Indonesia menyebut satu profil Andri. Ubah menjadi bahasa Inggris alami, makna tetap sama, dan tegaskan preview privat. Contoh arah: “My profile and projects ... I manage them in a private CMS, review drafts privately, and publish when they are ready.” Jangan menambah klaim bahwa konten tertentu sudah terbit.
- **P2 — Keadaan pertama kali menjalankan situs perlu satu kalimat.** [README.md](../../README.md) baris 63–67 menjelaskan owner opsional untuk CMS, tetapi pengguna dengan database baru dapat membuka halaman publik yang belum berisi konten. Tambahkan satu kalimat ID/EN bahwa konten baru muncul setelah diterbitkan melalui CMS. Ini mencegah pembaca mengira quick start gagal, tanpa memasukkan detail database internal.

## Standards dan pemeriksaan

- `bun run check`: lulus, exit 0. `git diff --check`: lulus, exit 0.
- Sebelas tautan README menuju file/anchor yang ada; script `dev`, `db:up`, `db:migrate`, dan `auth:provision-owner` serta key `.env.example` dicocokkan dengan source. Perintah salin env tidak menimpa file yang ada.
- Tidak ada source aplikasi/config yang diubah. Typecheck, lint, build, Playwright, serta database tidak dijalankan karena scope hanya Markdown.
- Temuan di atas terkait copy dan pengalaman pembaca, bukan kegagalan runtime.

## Keputusan

**Belum lulus.** Tukang perlu revisi copy terbatas pada README serta memperbarui handoff/bukti. Jangan commit sebelum audit ulang.

## Prompt revisi siap kirim kepada coder/tukang

```text
Revisi README bilingual pada branch codex/portfolio-rewrite. Baca docs/agents/readme-bilingual-refresh-audit.md dan handoff README awal. Periksa git status sebelum mengedit. Ubah hanya README.md dan handoff tukang.

1. Di kalimat pembuka ID dan EN, sebut jelas bahwa andri.cv adalah web portofolio pribadi saya / my personal portfolio website. Pertahankan nada personal, ringkas, dan fakta terverifikasi.
2. Rapikan prasyarat “Bun, Node, Docker” menjadi dua kalimat atau bullet utuh yang setara, bukan fragmen ID/EN bercampur.
3. Poles paragraf Inggris agar natural, konsisten menyebut satu profil dan proyek, menjelaskan CMS serta preview privat tanpa klaim konten sudah terbit.
4. Tambahkan satu kalimat dalam kedua bahasa setelah quick start: pada database baru, halaman publik baru berisi konten setelah diterbitkan lewat CMS. Jangan kembali memasukkan detail audit/manual internal.
5. Perbarui handoff dengan alasan copy dan hasil pemeriksaan. Jalankan bun run check, git diff --check, cek tautan README, dan cocokkan perintah dengan package.json/.env.example. Jangan ubah source aplikasi, commit, push, atau deploy. Serahkan untuk audit ulang mandor.
```

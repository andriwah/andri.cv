# Handoff penyederhanaan README bilingual

Tanggal: 5 Desember 2026. Branch: `codex/portfolio-rewrite`. Scope: hanya `README.md` di root, plus handoff tukang. Mandor menyusun keputusan dan copy; tukang menerapkan dan memeriksa. Tidak ada skill khusus “content writer” yang terpasang di katalog/folder skill lokal, jadi copy di bawah disusun dari brief terverifikasi dan prinsip editorial yang jelas.

## Keputusan editorial

README adalah pintu masuk proyek, bukan manual lengkap atau arsip audit. Judul utama **`andri.cv`**. Pembuka berfokus pada karya Andri sebagai software engineer dan tujuan situs. Hindari daftar rincian pribadi, nama klien, metrik yang belum diverifikasi, status database lokal, analisis audit, analogi panjang, serta detail schema/migrasi. Jangan tautkan domain produksi sebagai situs aktif sebelum dipastikan.

Kedua bahasa harus setara makna dan kualitasnya, bukan versi Inggris yang lebih singkat atau terjemahan kaku. Nada: percaya diri, hangat, profesional, lugas. Jangan memakai slogan besar seperti “revolutionary” atau klaim bahwa proyek personal tertentu sudah terbit. Jelaskan CMS privat, dua bahasa, draft/preview/publish, dan detail proyek sebagai kemampuan aplikasi, bukan janji konten yang sudah tersedia.

## Struktur README yang disetujui untuk eksekusi

1. `# andri.cv`, lalu tautan lompat `Bahasa Indonesia | English`.
2. **Bahasa Indonesia:** dua paragraf pendek: narasi portfolio dan penjelasan konten dinamis/CMS. Satu daftar ringkas “Yang ada di sini”.
3. **English:** isi setara, judul dan daftar yang setara.
4. **Stack / Teknologi:** tabel ringkas berlabel bilingual dan mengelompokkan teknologi, bukan menjabarkan setiap dependency. Kelompok: app (TanStack Start, React, TypeScript, Bun), tampilan/editor (Tailwind CSS, shadcn/Base UI, Tiptap), data/auth/bahasa (PostgreSQL, Drizzle, Better Auth, Paraglide JS), testing (Playwright).
5. **Run locally / Menjalankan lokal:** prasyarat Bun/Node/Docker Compose, langkah aman membuat `.env.local` dari `.env.example` tanpa menimpa yang ada, petunjuk mengisi placeholder secara privat, install, nyalakan Postgres, migrasi dev, dev server, URL lokal. Provision owner ditandai hanya untuk CMS dan ditautkan ke panduan lengkap; jangan membuat quick start gagal hanya karena owner belum dibuat. Test DB/Chromium dipindah ke tautan panduan tes.
6. **Documentation / Dokumentasi:** tautan singkat ke setup lengkap, context map, development, testing, Bruno, library, dan folder/config. Tidak perlu tabel sepuluh tujuan atau daftar arsip wave di README.

Target sekitar 80–110 baris setelah pemformatan; keterbacaan lebih penting daripada angka baris.

## Draf narasi bilingual untuk dipakai tukang

### Bahasa Indonesia

> `andri.cv` adalah ruang untuk mengenal pekerjaan saya sebagai software engineer—melalui profil, pengalaman, dan proyek yang saya pilih untuk dibagikan. Di sini saya ingin memberi konteks tentang apa yang saya bangun dan bagaimana saya mengerjakannya.
>
> Situs ini saya bangun agar ceritanya bisa terus berkembang. Konten profil dan proyek tersedia dalam Bahasa Indonesia dan Inggris, dikelola melalui CMS privat, ditinjau dalam preview, lalu diterbitkan saat siap. Saya dapat memperbaruinya tanpa mengubah source untuk setiap cerita baru.

Daftar fitur yang boleh ditulis singkat: profil dan detail proyek dua bahasa; CMS privat dengan draft, preview, publish; pengelolaan media; dasar SEO untuk halaman publik. Jangan menyatakan jumlah proyek atau konten tertentu sudah tayang.

### English

> `andri.cv` is a place to explore my work as a software engineer—through my profile, experience, and the projects I choose to share. Here, I want to give context to what I build and how I approach the work.
>
> I built the site so its stories can grow with my work. Profile and project content is available in Indonesian and English, managed through a private CMS, reviewed in preview, and published when ready. I can update it without changing the source for every new story.

Use natural English punctuation and grammar in the final README. Keep the first-person voice in both languages; do not turn it into a generic product pitch.

## Akurasi dan batas teknis

- Stack cocokkan dengan `package.json`, `vite.config.ts`, dan `docs/guides/libraries.md`. Bedakan stack aplikasi portfolio dari stack pekerjaan Andri di PT JAGA; README ini menjelaskan aplikasi repo.
- Setup cocokkan dengan `package.json`, `.env.example`, `docker-compose.yml`, dan `docs/guides/local-a-to-z.md`. Template env hanya salin jika file aktif belum ada. Isi placeholder sebelum menjalankan database/app. Jangan menampilkan secret nyata.
- `bun run db:migrate:test` dan `bunx playwright install chromium` merupakan persiapan tes, bukan syarat membaca situs. `auth:provision-owner` diperlukan jika ingin memakai CMS pada DB baru; ikuti panduan untuk mengisi `OWNER_USER_ID`.
- Link Markdown lokal harus menuju dokumen yang masih ada. Tidak ada screenshot, badge, URL demo, atau kontak tambahan tanpa aset/tujuan terverifikasi.
- README harus cukup untuk mulai; detail pemulihan, backup, dan cara kerja internal tetap di docs/guides/ serta runbook.

## Kriteria penerimaan dan bukti

- Judul tepat `andri.cv`; narasi ID/EN berpasangan, terasa personal, tidak oversharing atau mengklaim konten belum terbit.
- Kemampuan CMS, stack, cara menjalankan lokal, dan tautan docs ada. Perintah quick start benar dan aman terhadap `.env.local` yang sudah ada.
- README ringkas dan mudah dipindai; tidak menduplikasi manual A–Z, data pribadi, atau histori wave.
- Tukang jalankan `bun run check`, `git diff --check`, verifikasi link lokal dan perintah terhadap konfigurasi. Jika hanya README berubah, gate aplikasi penuh tidak perlu. Serahkan `docs/agents/readme-bilingual-refresh-tukang-handoff.md` dengan diff, hasil, dan batas verifikasi. Mandor audit lalu commit jika lulus.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan penyederhanaan README root pada branch codex/portfolio-rewrite. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/readme-bilingual-refresh-handoff.md, README.md saat ini, package.json, .env.example, docs/guides/local-a-to-z.md, dan docs/guides/libraries.md. Periksa git status sebelum mengubah apa pun.

Ubah hanya README.md untuk hasil pengguna: judul # andri.cv; narasi personal yang menarik dalam Bahasa Indonesia dan English dengan isi setara; ringkasan fitur portfolio dua bahasa + CMS privat/draft/preview/publish; kelompok tech stack yang benar; quick start lokal yang aman dan ringkas; tautan panduan lanjutan. Gunakan draf narasi dan keputusan editorial dalam handoff sebagai dasar, poles kalimat bila membantu, tetapi jangan tambah fakta pribadi, proyek terbit, metrik, demo/domain/screenshot, atau klaim yang belum diverifikasi. Jangan jadikan README manual internal/audit wave.

Pastikan perintah cocok dengan package.json dan tidak menimpa .env.local. Setup owner untuk CMS dirujuk jelas ke panduan, sedangkan langkah tes terpisah dari quick start app. Periksa semua tautan lokal, jalankan bun run check dan git diff --check. Tulis docs/agents/readme-bilingual-refresh-tukang-handoff.md dengan perubahan, alasan copy, hasil pemeriksaan, dan git status/diff. Jangan commit, push, deploy, atau ubah source aplikasi; berhenti untuk audit mandor.
```

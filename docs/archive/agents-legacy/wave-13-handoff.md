# Wave 13 — penyesuaian kecil ukuran peta Indonesia

Status: handoff mandor untuk coder/tukang, 6 Desember 2026. Branch `codex/portfolio-rewrite`; baseline Wave 12 lulus pada `7eff927`. Permintaan terbaru Andri: gambar peta Indonesia di hero Home dibesarkan **sedikit lagi**. Ini penyesuaian visual terbatas, bukan perubahan konten, CMS, atau motion.

## Kondisi awal

- Peta dirender oleh `PublicIdentityMap` di `src/modules/profile/components/public-identity-map.tsx`. Varian normal memakai `w-full max-w-[30rem]`; varian `compact` dipakai di tempat lain dan tidak termasuk revisi.
- Pada desktop, `PublicHome` menempatkan peta di kolom kedua grid `minmax(0,1fr) minmax(10rem,0.55fr)`. Lebar kolom ini dapat membatasi peta sebelum `max-width` tercapai.
- `src/styles.css` membatasi `.editorial-map` secara umum, lalu memakai `width: min(72vw,18rem)` pada `<= 760px`.
- Badge bendera/pekerjaan/negara berada di atas peta. SVG peta dekoratif dan warna gelap mengikuti tema.

## Keputusan dan batas perubahan

1. Besarkan **peta saja**, bukan badge atau keseluruhan header. Target visual: sekitar **10–12% lebih lebar** dari tampilan sekarang pada desktop/tablet, dan **5–8% lebih lebar** pada ponsel. Angka ini target perbandingan visual, bukan alasan memakai `transform: scale()` yang menyebabkan tumpang tindih.
2. Sesuaikan lebar kolom/container dan batas maksimum peta secara konsisten bila satu batas tidak berpengaruh. Jaga posisi peta di sisi judul pada desktop dan di atas judul pada tablet/ponsel. Peta tetap berada dalam tepi konten; badge tetap terpusat terhadap peta.
3. Pada 320–390 px, peta tetap relatif kecil sesuai keputusan Andri sebelumnya, tidak memaksa scroll horizontal, tidak menabrak badge atau judul. Teks judul CMS yang panjang dan kedua bahasa harus tetap aman.
4. Tidak mengubah file SVG, isi badge/CMS, grid dua gambar, tema, navigasi, animasi, atau konten lain.

## Kriteria penerimaan dan pemeriksaan

- Screenshot sebelum/sesudah atau ukuran bounding box membuktikan peta normal bertambah sesuai target pada 1440, 768, 390, dan 320 px. Varian `compact` tetap sama.
- Pada ID/EN dan tema terang/gelap, peta tidak terpotong; badge dan judul tidak saling menutupi; tidak ada horizontal overflow.
- Jalankan `bun run check`, `bun run typecheck`, `bun run lint`, `bun run build`, Playwright yang relevan untuk hero/responsif, dan `git diff --check`. Untuk perubahan visual kecil ini, verifikasi browser/screenshot yang jelas lebih penting daripada tes baru yang hanya menyalin angka CSS.
- Tulis `docs/agents/wave-13-tukang-handoff.md` dengan file yang berubah, perbandingan ukuran aktual, screenshot, hasil gate, dan status Git. Berhenti untuk audit mandor tanpa commit/push/deploy.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan penyesuaian kecil Wave 13 pada branch codex/portfolio-rewrite, baseline 7eff927. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, dan docs/agents/wave-13-handoff.md. Cek Git status/diff; jaga dua SVG sumber dummy milik Andri yang masih untracked.

Besarkan hanya peta Indonesia varian normal pada hero Home: sekitar 10–12% di desktop/tablet dan 5–8% di ponsel dibanding kondisi sekarang. Periksa batas max-width pada PublicIdentityMap, batas .editorial-map di CSS, serta lebar kolom grid hero; ubah secukupnya agar kenaikan benar-benar terlihat tanpa transform yang menabrak elemen lain. Badge tetap pada ukuran sekarang dan terpusat di atas peta. Pada 320, 390, 768, dan 1440 px, kedua bahasa dan kedua tema, pastikan peta tidak terpotong, judul dan badge tidak bertabrakan, serta tidak ada horizontal overflow. Jangan ubah SVG, CMS, gambar grid 4:8, navigasi, atau motion.

Jalankan check, typecheck, lint, build, Playwright hero/responsif yang relevan, dan git diff --check. Ambil screenshot/perbandingan ukuran sebelum-sesudah; tulis docs/agents/wave-13-tukang-handoff.md berisi bukti serta status Git. Ikuti functional programming, named arrow function, tipe konkret tanpa any manual, dan try/catch pada boundary bila relevan. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

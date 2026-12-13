# Tindak lanjut Wave 5 — Tailwind dan shadcn/ui

Tanggal: 2 Desember 2026. Status: **perlu dikerjakan tukang dan diaudit ulang; jangan commit/push**. Temuan ini muncul setelah commit Wave 5 `022f72a`, saat Andri menanyakan penggunaan `src/styles.css`.

## Keputusan mandor

Stack yang disepakati adalah **Tailwind CSS + CSS custom**, bukan CSS custom sebagai tempat seluruh slicing. Tailwind sudah aktif melalui `@import 'tailwindcss'` dan dipakai di beberapa bagian admin, tetapi halaman publik baru terutama memakai class semantik yang seluruh aturannya berada di `src/styles.css` (922 baris sesudah Wave 5). Keputusan desain mengizinkan CSS custom untuk token visual, tipografi display khusus, pseudo-element, dan aturan yang rumit bila ditulis sebagai utility. Namun layout, spacing, grid, flex, warna, border, dan responsif yang biasa sebaiknya memakai utility Tailwind secara konsisten. Ini adalah kekurangan arsitektur styling yang luput dari audit Wave 5; status fitur dan tes Wave 5 yang sudah lulus tetap tercatat.

Jangan mengganti semua aturan secara mekanis. Pertahankan hasil visual editorial yang sudah ditinjau dan kontrak aksesibilitas. Hindari menumpuk class panjang berulang; ekstrak komponen UI bila pola markup benar-benar berulang. Tetapkan token warna, font, dan ukuran yang dipakai berulang dalam satu sistem tema. CSS custom tetap boleh untuk aturan yang lebih terbaca di CSS, termasuk `clamp()` dan interaksi/selector yang spesifik.

## Temuan shadcn/ui

[Rencana induk](./portfolio-master-plan.md) memilih shadcn/ui untuk admin sesuai kebutuhan; [brief desain](./portfolio-design-brief.md) meminta sistem admin yang tenang dengan shadcn/ui. Namun `components.json` dan komponen lokal shadcn/ui belum ada. Editor proyek/profil dan login masih memakai elemen HTML serta CSS custom. Handoff Wave 4 menyebut pemakaian “hanya jika membantu”, sehingga instruksi itu terlalu longgar dan mandor tidak menangkap kesenjangan saat audit. Keputusan kini: **inisialisasi shadcn/ui yang kompatibel dengan stack saat ini dan gunakan komponen dasar yang memang dipakai admin**. Pilih secara terbatas, misalnya Button, Input, Textarea, Label, dan komponen pesan/form bila berguna; jangan mengimpor seluruh katalog. Styling situs publik editorial tidak perlu memakai komponen admin.

## Prompt siap kirim untuk tukang

```text
Kerjakan tindak lanjut styling Wave 5 di branch codex/portfolio-rewrite, sesudah commit 022f72a. Baca AGENTS.md, docs/agents/portfolio-master-plan.md, docs/agents/portfolio-design-brief.md, docs/agents/coding-standards.md, dan docs/agents/wave-5-style-followup.md. Jangan commit atau push; mandor akan audit dan commit setelah lulus.

Rapikan implementasi Tailwind + CSS custom. Halaman publik Wave 5 saat ini hampir seluruhnya bergantung pada class di src/styles.css yang telah mencapai 922 baris. Pindahkan aturan umum untuk layout, spacing, grid/flex, border, warna, dan breakpoint yang sederhana ke utility Tailwind pada komponen terkait. Simpan CSS custom untuk tema/token, tipografi editorial yang khusus, selector/pseudo-element, clamp, dan aturan yang lebih jelas sebagai CSS. Jangan menghapus CSS custom demi angka baris; utamakan konsistensi dan keterbacaan. Pertahankan komposisi editorial, perilaku responsif 1440/1024/768/390/320, state kosong, ID/EN, fokus/skip link, dan reduced-motion.

Inisialisasi shadcn/ui sesuai dokumentasi resmi yang berlaku untuk React/Vite dan Tailwind versi repo. Tambahkan hanya komponen lokal yang diperlukan untuk admin, minimal Button, Input, Textarea, dan Label. Terapkan pada login serta editor proyek/profil yang sudah ada; komponen pesan atau kontrol tambahan boleh dipakai bila benar-benar memperjelas UI. Jaga integrasi TanStack Form, Zod, status loading/disabled, label dan pesan error yang terkait field, keyboard/fokus, serta akses owner. Hindari mencampur style global button/input lama dengan varian shadcn hingga hasilnya tidak konsisten. Jangan memaksakan shadcn/ui ke halaman publik editorial.

Jangan mengubah model data, endpoint, konten, atau auth. Periksa seluruh class yang dihapus agar tidak dipakai halaman proyek/admin lain. Jalankan check, typecheck, lint, build, tes Playwright yang relevan, dan git diff --check. Serahkan diff/status, ringkasan aturan yang tetap di CSS custom beserta alasannya, daftar komponen shadcn/ui yang ditambahkan, dan screenshot pembanding publik serta admin pada desktop/mobile sebelum-sesudah. Mandor akan audit ulang hasil visual dan kode.
```

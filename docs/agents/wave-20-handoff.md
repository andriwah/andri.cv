# Wave 20 — Contact CTA terpusat (Section 05)

Status: **siap dikerjakan coder/tukang**, 7 Desember 2026. Branch `codex/portfolio-rewrite`. Baseline: commit `5413911` (Wave 19 lulus dan sudah di-commit). Wave ini mengganti tampilan Contact menjadi satu CTA terpusat seperti referensi komposisi, dengan copy orisinal dan tipografi project.

## Keputusan dan copy

1. **Contact tetap Section `05`** setelah Experience. Kicker hanya `05` — tanpa `CONTACT`, `KONTAK`, atau `05 · CONTACT`; mengikuti pola Section `03`/`04`.
2. **Komposisi terpusat:** kicker → judul dua baris → subcopy → tiga/empat tombol pil (Email primer, GitHub, LinkedIn, CV opsional). Referensi hanya untuk komposisi, bukan warna gradien, grid, atau copy.
3. **Tipografi project:** judul `font-editorial-heavy` tanpa serif italic/span bergaya berbeda; tombol memakai token project.
4. **Copy orisinal (dikunci):**
   - Judul baris 1: `id` **Punya ide yang ingin dibangun?** / `en` **Have an idea worth building?**
   - Judul baris 2: `id` **Mari kita mulai.** / `en` **Let's start.**
   - Subcopy saat email tersedia: `id` **Email adalah cara tercepat untuk menghubungi saya.** / `en` **Email is the quickest way to reach me.**
   - Subcopy saat email tidak ada tetapi tautan lain/CV ada: `id` **Hubungi saya lewat tautan di bawah.** / `en` **Reach me through the links below.**
   - Tombol: **Email saya** / **Email me**, **GitHub**, **LinkedIn**, **Unduh CV** / **Download CV** (CV hanya jika tersedia).
5. **Pertahankan data dan perilaku:** email → `mailto:`, GitHub/LinkedIn → tautan CMS dengan `target="_blank" rel="noreferrer"`, CV memakai URL preview/admin atau publik sesuai `isPreview`. Jika tidak ada email, tautan, maupun CV, section tidak dirender (perilaku sekarang). Tidak ada perubahan schema/CMS/API.
6. **Footer tidak diubah** pada wave ini.

## Scope dan batas pekerjaan

### Yang dikerjakan

1. **`src/modules/profile/components/public-profile-contact.tsx`**
   - Pertahankan `section#contact` dan `aria-labelledby="contact-title"`.
   - Struktur terpusat: `text-center`, padding vertikal besar (`py-[clamp(4rem,8vw,7rem)]`), `border-y border-editorial-rule bg-editorial-paper-raised` sebagai band netral project (tanpa gradien hijau referensi).
   - Kicker `05` dengan `data-testid="contact-kicker"`, `tabular-nums text-editorial-accent`, di tengah.
   - `h2#contact-title` berisi dua baris (`span.block` dengan kelas sama) memakai `text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink`, `mx-auto max-w-[24ch] text-balance`, plus skala mobile yang sama dengan Section `03`/`04`. Tidak ada serif italic.
   - Subcopy di bawah judul: `mx-auto mt-6 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body text-pretty`.
   - Tombol: `mt-8 flex flex-wrap justify-center gap-3`. Semua `<a>` dengan `min-h-11 rounded-full px-5 text-sm font-semibold`, `inline-flex items-center gap-2`, fokus keyboard jelas.
     - Primer (email): `bg-editorial-ink text-editorial-paper`; ikon `Mail` dari `lucide-react`.
     - Sekunder: `border border-editorial-rule bg-editorial-paper text-editorial-ink`; ikon GitHub/LinkedIn memakai SVG brand inline `fill="currentColor"` dan `aria-hidden="true"`; CV memakai ikon `Download` dari `lucide-react`.
     - Hanya render tombol yang datanya tersedia. Jangan membuat tautan mati.
   - Subcopy memilih varian berdasarkan ketersediaan email; jangan menyebut kanal yang tidak dirender.
2. **`messages/id.json` dan `messages/en.json`**
   - Tambah `contact_headline_question`, `contact_headline_action`, `contact_subcopy_email`, `contact_subcopy_links`, `contact_email_action`, `contact_cv_action`.
   - Hapus `contact_heading` dan `send_email` hanya jika grep memastikan tidak ada pemakaian lain. Jangan hapus `contact_nav` (header), `media_download_file` (media picker), atau key admin.
   - Jangan edit `src/paraglide/` manual; jalankan `bun run typecheck`.
3. **`tests/api/profile.spec.ts`**
   - Perbarui assertion Contact:
     - Saat terbit: `#contact` tampil, kicker `05`, judul dua baris sesuai bahasa, subcopy email sesuai bahasa.
     - Tautan email `mailto:` memakai nama tombol Email; GitHub dan LinkedIn memakai href CMS; CV memakai label `Unduh CV`/`Download CV` saat `cvMediaId` ada.
     - Saat kosong/sparse: `#contact` tetap tidak ada.
     - Preview admin: `#contact` tampil untuk profil sintetis.
   - Pertahankan matriks overflow/ID-EN/light-dark dan seluruh assertion Tech Stack/Experience.
   - Simpan screenshot Contact pada state terbit: `.tools/state/wave-20/contact-published-{id,en}-{light,dark}-{1440,768,390,320}.png` (16 file). Sertakan pemeriksaan visual 1440 ID light, 390 EN dark, dan 320 px tanpa overflow.
4. **`docs/agents/wave-20-tukang-handoff.md`**
   - Tulis laporan sesuai [template](./coder-tukang-handoff-template.md): file berubah, bukti visual, hasil gate aktual, dan `git status --short --branch`.

### Di luar cakupan (JANGAN disentuh)

- Schema database, migrasi, API/schema profil, form `/admin/profile`, `src/styles.css`, token global.
- Hero, About, Projects, Tech Stack, Experience, footer, header.
- Motion/animasi, CMS contact, Bruno, deploy/VPS.
- Enam file `.svg` untracked di `public/`.
- Dev server yang berjalan di port `3000`.

## Kriteria penerimaan

- Section Contact tampil terpusat dan proporsional di 1440/768/390/320 px, ID/EN, light/dark; tidak ada horizontal overflow.
- Kicker hanya `05`; judul dua baris tanpa serif italic/span gaya berbeda; subcopy memakai varian yang benar sesuai ketersediaan email.
- Tombol hanya untuk data yang ada; email memakai `mailto:`, tautan eksternal memakai `target="_blank" rel="noreferrer"`, CV memakai URL preview/publik yang benar.
- Sparse contact (tanpa email, GitHub, LinkedIn, CV) tetap tidak merender section.
- Tidak ada perubahan schema/CMS/API/CSS/komponen lain; enam SVG tetap untracked.
- Kode mengikuti [coding standards](./coding-standards.md): named arrow function, tipe konkret, tanpa `any` manual, aksesibilitas tombol/fokus terjaga.
- Gate lulus: `bun run lint`, `bun run typecheck`, `bun run build`, `bun run test:api` penuh, `bunx prettier --check` pada file yang diubah, dan `./scripts/rtk git diff --check`.
- `bun run check` lokal kemungkinan tetap gagal hanya karena `.claude/settings.local.json` untracked; laporkan hasil aktual dan jangan ubah konfigurasi tooling.

## Prompt siap kirim kepada coder/tukang

```text
Kerjakan Wave 20 pada branch codex/portfolio-rewrite (baseline commit 5413911; Wave 19 sudah lulus dan di-commit). Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, .agents/skills/design-taste-frontend/SKILL.md, docs/agents/coding-standards.md, .agents/skills/copywriting/SKILL.md, docs/agents/wave-19-handoff.md, dan docs/agents/wave-20-handoff.md. Periksa HEAD, status, dan diff sebelum mulai; jangan menyentuh perubahan di luar scope.

Wajib hemat dan disiplin tooling: gunakan ./scripts/rtk untuk command shell yang didukung (rtk git, rtk grep, rtk ls, rtk find, rtk git diff), batch command terkait dalam satu panggilan, dan baca/tulis file dengan tool file (bukan cat/sed). Jika command otomatis ditulis ulang menjadi `rtk ...`, itu normal. Ikuti skill coder-tukang, design-taste-frontend, copywriting, dan coding-standards.

Keputusan Andri:
1. Contact tetap Section 05; kicker hanya "05" tanpa label CONTACT/KONTAK.
2. Tampilan diganti menjadi CTA terpusat: kicker → judul dua baris → subcopy → tombol pil Email (primer), GitHub, LinkedIn, dan CV jika tersedia. Referensi hanya untuk komposisi; jangan meniru gradien hijau, grid, atau copy gambar.
3. Copy final: ID "Punya ide yang ingin dibangun?" / "Mari kita mulai."; EN "Have an idea worth building?" / "Let's start." Subcopy email: ID "Email adalah cara tercepat untuk menghubungi saya." / EN "Email is the quickest way to reach me." Subcopy tanpa email tetapi ada tautan/CV: ID "Hubungi saya lewat tautan di bawah." / EN "Reach me through the links below." Tombol: "Email saya"/"Email me", "GitHub", "LinkedIn", "Unduh CV"/"Download CV".
4. Tipografi project: font-editorial-heavy, tanpa serif italic; pakai token @theme yang ada.
5. Pertahankan data/perilaku contact: mailto, target blank + rel noreferrer, CV preview/publik, dan section tidak dirender jika tidak ada email/GitHub/LinkedIn/CV.

Implementasi:
- Ubah public-profile-contact.tsx menjadi section terpusat dengan band border-y + bg-editorial-paper-raised, section#contact, kicker data-testid="contact-kicker" hanya "05", h2#contact-title dua baris span.block dengan kelas sama, subcopy, dan tombol pil. Gunakan Mail/Download dari lucide-react; GitHub/LinkedIn memakai SVG brand inline aria-hidden. Render hanya tombol yang datanya ada; jangan buat tautan mati.
- Tambah key messages contact_headline_question, contact_headline_action, contact_subcopy_email, contact_subcopy_links, contact_email_action, contact_cv_action. Hapus contact_heading/send_email hanya jika grep memastikan tidak dipakai lagi. Jangan edit src/paraglide manual.
- Perbarui tests/api/profile.spec.ts: contact tampil/tertutup, kicker 05, judul/subcopy ID-EN, href email/GitHub/LinkedIn/CV, preview, sparse contact, tanpa overflow. Simpan screenshot contact-published-* di .tools/state/wave-20/.

Jalankan bun run lint, bun run typecheck, bun run build, bun run test:api penuh, bunx prettier --check pada file yang diubah, dan ./scripts/rtk git diff --check. Tulis docs/agents/wave-20-tukang-handoff.md sesuai template dengan bukti visual, hasil gate, dan git status. Jangan commit, push, atau deploy; berhenti untuk audit mandor.
```

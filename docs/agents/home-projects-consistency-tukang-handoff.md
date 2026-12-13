# Hasil Coder — HOME-PROJECTS-1 / HOME-PROJECTS-2

- **Baseline / Mandat:** branch `codex/portfolio-rewrite`, baseline `c31765a`; [home-projects-consistency-handoff.md](home-projects-consistency-handoff.md). Status: siap audit Mandor.
- **Perubahan:**
  - `src/modules/projects/components/home-projects-section.tsx` — h2 `#work-title` memakai kelas tipografi yang sama dengan `#stack-title`/`#experience-title` (`text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere` + override mobile `max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]`); `whitespace-nowrap`/`font-display` lama dihapus. Container, alignment kanan desktop, `id`, dan testid dipertahankan.
  - Empty state Home: bila `cards` bukan `null` dan tidak ada kartu `published`, render blok `data-testid="home-projects-empty"` bergaya empty state halaman Projects (`border-y`, padding, heading `text-type-section-heading`, deskripsi body) memakai `m.projects_empty_heading` + `m.projects_empty_description`; tidak ada grid/kartu. `cards === null` tetap alert `m.projects_unavailable`; 1–3 proyek tetap memakai placeholder seperti sebelumnya. `src/modules/projects/home-projects.ts` tidak diubah.
  - `tests/api/project-order-delete.spec.ts` — assertion 4 placeholder saat kosong diganti assertion empty state (heading/deskripsi, kartu 0, grid 0) pada dua skenario; pemeriksaan layout grid empty diganti pemeriksaan kesamaan computed typography `#work-title` vs `#stack-title` di 1440/768/625/390/320; assertion lama `Bebas Neue` dihapus karena judul tidak lagi memakai font display.
  - `tests/api/profile.spec.ts` — assertion 4 placeholder Home kosong diganti empty state yang sama (test ini juga mengosongkan proyek).
- **Pemeriksaan:**
  - `bun run check` → PASS (exit 0).
  - `bun run lint` → PASS (exit 0).
  - `bun run typecheck` → PASS (exit 0).
  - `bun run test:api tests/api/project-order-delete.spec.ts tests/api/projects.spec.ts` → **13/13 PASS** (56,0 s).
  - `bun run test:api tests/api/profile.spec.ts` → **7/7 PASS** (1,1 m), dijalankan karena assertion-nya ikut diubah.
  - `./scripts/rtk git diff --check` → PASS.
- **Screenshot:** `.tools/state/home-projects/home-projects-empty-{id,en}-{light,dark}-{1440,390}.png` (8 file, section `#work`). Diperiksa: `id-light-1440` dan `en-dark-390` — heading/deskripsi empty terlihat, kartu 0, CTA tetap, tanpa overflow.
- **Keputusan / batasan:** unit test `buildHomeProjectCards([])` tetap mengharapkan 4 placeholder karena helper tidak diubah dan keputusan empty state ada di komponen. Pemeriksaan layout grid/first-card untuk skenario kosong dihapus karena elemen tersebut memang tidak dirender. Tidak ada full-suite/Lighthouse pada task ini; screenshot memakai fixture sintetis, bukan bukti konten final.
- **Status:** siap review Mandor. Belum commit/push/deploy.

## HOME-PROJECTS-2 — empty state rata tengah

- **Baseline:** `b8f3389` (HOME-PROJECTS-1 sudah approved/committed).
- **Perubahan:** `src/modules/projects/components/home-projects-section.tsx` — blok `[data-testid="home-projects-empty"]` mendapat `text-center`; paragraf `max-w-[52ch]` mendapat `mx-auto`. Border-y, padding, copy, heading level, id/testid, CTA, dan state lain tidak berubah; halaman Projects tidak disentuh.
- **Pemeriksaan:**
  - `bun run check` → PASS; `bun run lint` → PASS; `bun run typecheck` → PASS.
  - `bun run test:api tests/api/project-order-delete.spec.ts` → **7/7 PASS** (48,0 s).
  - `./scripts/rtk git diff --check` → PASS.
- **Screenshot:** `.tools/state/home-projects/home-projects-empty-centered-{id,en}-{light,dark}-{1440,390}.png` (8 file). Diperiksa: `id-light-1440` dan `en-dark-390` — heading dan deskripsi rata tengah, tanpa overflow, CTA tetap.
- **Batas verifikasi:** screenshot memakai fixture sintetis; tidak ada full-suite/Lighthouse pada task ini.
- **Status:** siap review Mandor. Belum commit/push/deploy.

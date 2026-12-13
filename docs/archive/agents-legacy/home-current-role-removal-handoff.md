# Handoff: hapus blok jabatan saat ini dari Home

Baseline `5c896fd` pada branch `codex/portfolio-rewrite`.

Andri meminta dua baris “Current role: …” dan “At … · …” dihilangkan sebelum pekerjaan motion. `PublicHome` merender blok yang sama di Hero dan About. Scope handoff mencakup kedua lokasi agar blok yang diminta hilang dari Home dalam bahasa ID dan EN. Preview profil memakai komponen yang sama. Data profil di CMS serta entri Experience tetap tersedia.

## Prompt siap kirim kepada coder/tukang

```text
Setup sebagai coder/tukang untuk andri.cv pada branch codex/portfolio-rewrite. Baca AGENTS.md, .agents/skills/coder-tukang/SKILL.md, docs/agents/coding-standards.md, dan docs/agents/home-current-role-removal-handoff.md.

Hapus blok dua baris “Current role: …” dan “At … · …” beserta padanan ID dari Hero dan About di src/modules/profile/components/public-profile.tsx. Pertahankan headline, intro, kontribusi, dan Experience. Batasi perubahan pada render Home dan preview profil yang memakai komponen yang sama. Pertahankan field CMS, payload, database, dan data yang sudah tersimpan. Motion di luar scope.

Sesuaikan assertion lama di tests/api/profile.spec.ts. Verifikasi blok tidak muncul di Hero dan About pada Home publik serta preview profil dalam ID dan EN meskipun field sumber terisi. Pertahankan pemeriksaan penyimpanan field CMS dan pastikan Experience masih tampil. Periksa Hero dan About di desktop serta HP setelah blok dihapus.

Jalankan bun run check, bun run lint, bun run typecheck, bun run build, bun run test:api tests/api/profile.spec.ts, dan git diff --check. Catat hasil aktual dan bukti visual di docs/agents/home-current-role-removal-tukang-handoff.md. Berhenti untuk audit mandor. Jangan commit, push, atau deploy.
```

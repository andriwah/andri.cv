# Audit setup Bruno lokal

Status: **LULUS** · 5 Desember 2026. Baseline: `e800044` pada branch `codex/portfolio-rewrite`.

## Spec

- Bruno Flatpak `com.usebruno.Bruno` versi `v4.3.0` stable terpasang di instalasi user. Proses desktop Bruno terlihat berjalan. Handoff tukang mencatat koleksi dibuka di GUI dan request **API health** dikirim dari panel Bruno dengan HTTP 200 serta assertion lulus.
- Koleksi berisi environment `Local` dengan `baseUrl` `http://127.0.0.1:3000`, request `GET /api/health`, dokumentasi, dan assertion status/body yang cocok dengan `src/routes/api/health.ts`.
- Panduan `docs/guides/bruno-local.md` menjelaskan startup lokal, membuka koleksi, memilih environment, request health, auth owner, dan pemeliharaan. Panduan development/testing menautkannya. Playwright tetap ditetapkan sebagai tes otomatis.
- Tidak ditemukan kredensial, cookie, token, nilai `.env.local`, atau data klien dalam koleksi. Tidak ada perubahan source aplikasi atau dependency.

## Standards dan verifikasi mandor

- `flatpak info com.usebruno.Bruno`: terpasang, origin Flathub, versi `v4.3.0`, installation `user`.
- `bun run check`: lulus. `git diff --check` dan pemeriksaan whitespace file Bru: lulus.
- Database Docker sehat. Mandor menjalankan `bun run dev --host 127.0.0.1`, lalu `curl http://127.0.0.1:3000/api/health`: HTTP 200 dengan `{"status":"ok","database":"connected"}`. Dev server dihentikan sesudahnya.
- Pemeriksaan file menemukan sintaks request dan assertion Bruno sejalan dengan dokumentasi resmi. Test dari UI dan status indikatornya berasal dari laporan tukang; mandor tidak mengulangi interaksi GUI secara independen.
- Typecheck, lint, build, dan seluruh Playwright tidak diulang karena diff hanya koleksi Bruno dan Markdown. Tes request manual tidak menggantikan Playwright.

## Keputusan

Tidak ada blocker atau revisi. Perubahan dalam scope dapat di-commit lokal setelah staged diff diperiksa. Tidak ada push atau deployment.

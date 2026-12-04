# Handoff tukang — <task / wave>

Tanggal: <YYYY-MM-DD> · Branch: `<branch>`
Mandat sumber: [<handoff/plan>](<relative link>) · [audit aktif, bila ada](<relative link>)

## Cakupan

- Kriteria mandor yang dikerjakan: <ringkas dan spesifik>
- Di luar cakupan yang tetap ditunda: <ringkas>
- Penyimpangan dari rencana dan alasannya: <atau “Tidak ada”>

## Perubahan

| File     | Perubahan dan alasan |
| -------- | -------------------- |
| `<path>` | <ringkasan>          |

## Bukti kriteria dan temuan audit

| Kriteria/temuan | Bukti yang dapat diperiksa                                           |
| --------------- | -------------------------------------------------------------------- |
| <invariant>     | <assertion, route/line, hasil DB, inspeksi browser, atau screenshot> |

## Pemeriksaan

| Perintah    | Hasil aktual                                                               |
| ----------- | -------------------------------------------------------------------------- |
| `<command>` | LULUS/GAGAL/TIDAK DIJALANKAN · exit `<n>` · <ringkasan output atau alasan> |

Jangan sertakan credential, password, atau URL koneksi yang memuat rahasia.

## Keputusan teknis

- <keputusan dan alasan, termasuk konsekuensi yang relevan>

## Screenshot

- Desktop: `<absolute path or “tidak diminta”>`
- Mobile: `<absolute path or “tidak diminta”>`

## Status akhir

- Hal yang masih terbuka: <atau “Tidak ada dalam scope ini”>
- Branch: `<branch>`
- `git status --short --branch`: <hasil aktual, termasuk perubahan terdahulu yang tetap ada>
- `git diff --check`: <hasil aktual>
- Siap untuk audit mandor. Berhenti di wave ini; commit, push, atau deployment hanya dilakukan atas instruksi eksplisit Andri.

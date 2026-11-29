# TEST REPORT

Jalankan semua uji: `npm test` (atau `node scripts/run-tests.mjs`; satu suite: `node scripts/run-tests.mjs drive`). CI menjalankannya di `ci.yml`.
Jumlah uji per suite tercetak oleh `npm test` — tidak dicatat di sini agar tidak basi.

| Suite | Cakupan |
|---|---|
| `t_v71` | Penjualan tunai/bon, piutang, void, stok, hapus ruang kerja |
| `t_v2` | Enkripsi ekspor, net worth, health score, simulasi pelunasan, goal, langganan, restoreGuard, migrasi data |
| `t_accounting` | Invarian akuntansi (neraca, persediaan) |
| `t_sw` | Service worker: hanya aset yang di-cache, non-GET/lintas-origin diabaikan |
| `t_dialog` | Logika murni dialog (fokus, Escape, trap) |
| `t_drive` | Sinkron Drive: id aman, retry/timeout, konflik, strict/force, antrean, file ganda |
| `t_autobackup` | Cadangan otomatis: konflik tidak menimpa, overwrite eksplisit, jalur normal |
| `t_shadow` | Penjaga regresi: `askConfirm` lokal vs `askDialog` di `App.jsx` |
| `t_privacy` | Klaim kebijakan privasi cocok dengan kode; `PRIVACY.md` tidak basi; teks Onboarding tidak berlebihan |
| `t_a11y` | Kontras WCAG AA semua tema (+400 tema acak), teks kecil/transparan, tombol berlabel, landmark, meta |

Di luar `npm test`, CI juga menjalankan `vite build` dan Lighthouse (job `lighthouse`; aksesibilitas ≥ 90 wajib).

## TIDAK diuji otomatis (jangan dianggap lulus)
Render UI/E2E (registrasi, login, ruang kerja, POS, restore, offline), 2 perangkat nyata untuk konflik sinkron, Google OAuth/Drive asli, OCR/AI, APK, responsif tablet/desktop, layar di dalam aplikasi untuk aksesibilitas (butuh Playwright + axe).

## v16 — Visual Polish & Interaction Refinement
- `npm test`: **11/11 suite lulus**.
- Tambahan regresi `tests/t_v16.mjs`: 9 pemeriksaan source-level untuk skeleton, save feedback, reduced-motion, target sentuh, dan dashboard mobile.
- `npm run build`: **belum dapat dijalankan di environment ini** karena instalasi dependency npm tidak selesai sebelum timeout; `node_modules/vite` tidak tersedia. Tidak ada perubahan dependency pada v16.

## v17 — Recovery & Safety Copy UI
- `npm test`: **12/12 suite lulus**.
- `tests/t_v17.mjs`: **8/8 pemeriksaan source-level lulus**.
- Pemeriksaan bundle tidak dapat dijalankan karena `esbuild` tool handoff tidak tersedia di environment ini; tidak ada klaim build runtime.

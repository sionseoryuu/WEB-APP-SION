# LIFE OS v24 — Runtime Performance Pass

## Fokus
v24 melanjutkan v23 dengan optimasi runtime yang aman dan dapat diukur di browser.

### Perubahan
- Idle-time prefetch untuk screen yang paling mungkin dibuka berikutnya.
- Prefetch dilewati pada Save-Data, `slow-2g`, dan `2g` agar tidak membebani koneksi terbatas.
- Navigation Timing dicatat ke telemetry lokal `window.__LIFE_OS_PERF__`.
- E2E performance smoke memverifikasi `app-ready` dan ketersediaan navigation timing.
- `scripts/perf-budget.mjs` memberikan ukuran total asset JS/CSS dan asset terbesar setelah production build.
- Budget script bersifat diagnostik; perubahan chunk tidak otomatis membuat CI rapuh hanya karena variasi kecil ukuran bundle.

## Verifikasi
- `npm test`: 19/19 suite lulus.
- Production build belum diklaim berhasil karena environment pengembangan tidak memiliki dependency `node_modules` yang dapat digunakan secara lokal.
- Browser E2E tersedia di CI melalui Playwright; hasil runtime aktual harus dibaca dari artifact CI.

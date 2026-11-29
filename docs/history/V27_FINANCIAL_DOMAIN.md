# LIFE OS v27 — Financial Domain Extraction

## Tujuan
Memindahkan aturan kalkulasi keuangan dari App.jsx ke domain modules tanpa mengubah struktur data, persistence contract, atau UI.

## Perubahan
- `src/features/finance/accounts.js` — saldo rekening dan transfer.
- `src/features/finance/analytics.js` — deret bulanan dan financial health score.
- `src/features/finance/debt.js` — outstanding debt dan payoff simulation.
- `src/features/finance/goals.js` — progress target.
- `src/features/finance/subscriptions.js` — recurring subscription totals.
- `src/features/finance/netWorth.js` — net worth dan asset allocation.
- `src/features/finance/index.js` — domain facade + `buildFinanceDerived` untuk metrik dashboard.
- `src/features/financeCalc.js` — compatibility facade agar import lama tetap bekerja.
- `App.jsx` — hanya mengonsumsi `buildFinanceDerived`; tidak lagi memiliki kalkulasi derived finance besar.

## Compatibility
Tidak ada perubahan pada key localStorage, struktur export/import JSON, field data transaksi, akun, budget, savings, debt, atau investment.

## Verification
- 22/22 test suites lulus.
- 10/10 v27 checks lulus.
- Production build belum diverifikasi karena dependency npm belum tersedia di environment pengembangan.

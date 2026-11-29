# LIFE OS v28 — Business Domain Extraction

## Fokus
Memecah pure business logic dari `src/business/bizLogic.js` menjadi domain modules tanpa mengubah public API yang dipakai UI.

## Perubahan
- `src/business/domain/common.js`: primitive, business constants, workspace/business data adapter.
- `accounting.js`: ledger builder, journal aggregation, trial-balance helpers.
- `reports.js`: income statement, balance sheet, sales summary.
- `stock.js`: stock value, low-stock, weighted-cost calculations.
- `payroll.js`: payslip calculation and payroll keys.
- `text.js`: receipt/payslip/report text and CSV utilities.
- `assets.js`: depreciation schedule and asset summaries.
- `cashflow.js`: direct cash-flow calculation.
- `sales.js`: POS quantity validation, sale/void state transitions.
- `bizLogic.js` remains a compatibility facade, so existing UI imports do not need to change.

## Compatibility
- JSON schema unchanged.
- Existing business UI imports remain `./bizLogic.js`.
- No React component API was intentionally changed.

## Validation
- `23/23` existing + v28 regression suites pass.
- v28 checks: `19/19` pass.
- Production build not claimed in this environment because dependencies were not installed.

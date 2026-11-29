# LIFE OS v24 Handoff

1. Run `npm install` with Node 20+.
2. Run `npm test`.
3. Run `npm run build`.
4. Run `npm run perf:budget` to inspect production asset sizes.
5. Run `npm run test:e2e` after the build to capture runtime browser metrics.
6. Inspect `LIFE_OS_PERF` output and Playwright artifacts before setting hard performance budgets.

v24 intentionally avoids hardcoding aggressive LCP/INP thresholds before the first stable CI baseline is collected.

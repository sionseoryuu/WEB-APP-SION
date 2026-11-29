# LIFE OS v25 Handoff

1. `npm install` with Node 20+.
2. `npm test`.
3. `npm run build`.
4. On the first verified build, run `npm run perf:baseline` and review `performance-baseline.json`.
5. Commit the baseline only after confirming the build is representative.
6. Subsequent CI runs use `npm run perf:ci`.
7. Review Lighthouse and Playwright artifacts before changing budgets.

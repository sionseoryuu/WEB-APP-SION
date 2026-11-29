import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const dist = path.join(root, 'dist/assets');
const files = fs.existsSync(dist) ? fs.readdirSync(dist).filter(f => /\.(js|css)$/.test(f)) : [];
let total = 0, max = 0;
for (const f of files) { const n = fs.statSync(path.join(dist, f)).size; total += n; max = Math.max(max, n); }
const kb = n => Math.round(n / 1024);
console.log(`PERF_BUDGET assets=${files.length} total=${kb(total)}KB max=${kb(max)}KB`);
// Keep this a diagnostic gate, not a brittle failure: Vite/plugin changes can alter chunking.
if (!files.length) { console.error('No production assets found. Run npm run build first.'); process.exit(1); }
const maxWarn = 450 * 1024;
if (max > maxWarn) console.warn(`WARN largest asset exceeds ${kb(maxWarn)}KB`);

// Optional CI regression gate. Baseline is intentionally opt-in so the first
// deployment can establish real numbers instead of guessing thresholds.
const baselinePath = path.join(root, 'performance-baseline.json');
const update = process.argv.includes('--update-baseline');
const baseline = fs.existsSync(baselinePath) ? JSON.parse(fs.readFileSync(baselinePath, 'utf8')) : null;
const current = { assets: files.length, totalBytes: total, largestBytes: max };
if (update) {
  fs.writeFileSync(baselinePath, JSON.stringify({ version: 1, ...current }, null, 2) + '\n');
  console.log(`PERF_BASELINE updated total=${kb(total)}KB max=${kb(max)}KB`);
} else if (baseline && Number(baseline.totalBytes) > 0 && Number(baseline.largestBytes) > 0) {
  const totalLimit = Number(baseline.totalBytes) * 1.10;
  const largestLimit = Number(baseline.largestBytes) * 1.10;
  let failed = false;
  if (total > totalLimit) { console.error(`PERF_REGRESSION total assets ${kb(total)}KB > baseline +10% (${kb(totalLimit)}KB)`); failed = true; }
  if (max > largestLimit) { console.error(`PERF_REGRESSION largest asset ${kb(max)}KB > baseline +10% (${kb(largestLimit)}KB)`); failed = true; }
  if (!failed) console.log('PERF_REGRESSION OK baseline +10%');
  if (process.env.CI && failed) process.exit(2);
} else {
  console.log('PERF_BASELINE not present; diagnostic mode only.');
}

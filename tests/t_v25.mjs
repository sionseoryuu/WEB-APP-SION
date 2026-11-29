// v25: performance baseline + CI regression gate.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname); const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let pass=0,fail=0; const ok=(n,c)=>{c?pass++:fail++;console.log(`${c?'OK  ':'GAGAL'} ${n}`)};
const pkg=JSON.parse(read('package.json')), script=read('scripts/perf-budget.mjs'), baseline=JSON.parse(read('performance-baseline.json'));
ok('perf:baseline command tersedia', pkg.scripts['perf:baseline'] === 'npm run build && node scripts/perf-budget.mjs --update-baseline');
ok('perf:ci command tersedia', pkg.scripts['perf:ci'] === 'npm run build && node scripts/perf-budget.mjs');
ok('baseline schema tersedia', baseline.version === 1 && 'totalBytes' in baseline && 'largestBytes' in baseline);
ok('regression gate memakai toleransi +10%', /1\.10/.test(script));
ok('regression gate hanya memblokir CI', /process\.env\.CI/.test(script) && /process\.exit\(2\)/.test(script));
ok('update baseline eksplisit', /--update-baseline/.test(script) && /PERF_BASELINE updated/.test(script));
ok('baseline pertama tidak memblokir', /Number\(baseline\.totalBytes\) > 0/.test(script));
ok('v24 diagnostic tetap dipertahankan', /PERF_BUDGET/.test(script) && /maxWarn/.test(script));
ok('lighthouse workflow tetap tersedia', fs.existsSync(path.join(root,'.github/workflows/ci.yml')) && /@lhci\/cli/.test(read('.github/workflows/ci.yml')));
console.log(`\n${pass} lulus, ${fail} gagal`); process.exit(fail?1:0);

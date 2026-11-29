// v24: runtime performance instrumentation + constrained-connection prefetch.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname); const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let pass=0,fail=0; const ok=(n,c)=>{c?pass++:fail++;console.log(`${c?'OK  ':'GAGAL'} ${n}`)};
const perf=read('src/features/performance.js'), pre=read('src/features/prefetch.js'), main=read('src/main.jsx'), pkg=JSON.parse(read('package.json'));
ok('navigation timing capture tersedia', /captureNavigationTiming/.test(perf) && /getEntriesByType\('navigation'\)/.test(perf));
ok('prefetch idle tersedia', /requestIdleCallback/.test(pre) && /effectiveType/.test(pre));
ok('data saver tidak dipaksa prefetch', /saveData/.test(pre));
ok('prefetch dipanggil setelah app ready', /scheduleFeaturePrefetch\(\)/.test(main));
ok('perf budget script tersedia', fs.existsSync(path.join(root,'scripts/perf-budget.mjs')));
ok('perf budget tidak memblokir perubahan chunk kecil', /maxWarn/.test(read('scripts/perf-budget.mjs')));
ok('runtime performance E2E tersedia', fs.existsSync(path.join(root,'tests/e2e/performance.spec.js')));
ok('npm perf budget command tersedia', pkg.scripts['perf:budget'] === 'npm run build && node scripts/perf-budget.mjs');
ok('v23 foundations dipertahankan', /largest-contentful-paint/.test(perf) && /__LIFE_OS_PERF__/.test(perf));
console.log(`\n${pass} lulus, ${fail} gagal`); process.exit(fail?1:0);

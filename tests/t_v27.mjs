// v27: financial domain extraction regression checks.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const app = read('src/App.jsx');
const index = read('src/features/finance/index.js');
const calc = read('src/features/financeCalc.js');

ok('finance domain directory exists', fs.existsSync(path.join(root, 'src/features/finance')));
ok('finance barrel exists', fs.existsSync(path.join(root, 'src/features/finance/index.js')));
ok('financeCalc remains compatibility facade', /from '\.\/finance\/index\.js'/.test(calc));
ok('App imports finance domain', /from ['"]\.\/features\/finance\/index\.js['"]/.test(app));
ok('App delegates derived finance metrics', /buildFinanceDerived\(data, CURRENT_MONTH, lang\)/.test(app));
ok('App no longer owns the large derived finance calculation', !/const accountBalances = \{\};/.test(app.slice(app.indexOf('const derived'), app.indexOf('// --- CRUD HANDLERS ---'))));
ok('account balance domain extracted', /export function accountBalances/.test(read('src/features/finance/accounts.js')));
ok('debt simulation domain extracted', /export function payoffSimulation/.test(read('src/features/finance/debt.js')));
ok('net worth domain extracted', /export function netWorth/.test(read('src/features/finance/netWorth.js')));
ok('budget projection still uses existing data model contract', /effectiveBudgets/.test(read('src/features/dataModel.js')));
console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

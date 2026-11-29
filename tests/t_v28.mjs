// v28: business domain extraction regression checks.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const facade = read('src/business/bizLogic.js');
const domain = ['common','accounting','reports','stock','payroll','text','assets','hpp','cashflow','sales'];

ok('business domain directory exists', fs.existsSync(path.join(root, 'src/business/domain')));
domain.forEach((name) => ok(`${name} domain module exists`, fs.existsSync(path.join(root, `src/business/domain/${name}.js`))));
ok('bizLogic is a compatibility facade', facade.split('\n').filter((x) => x.startsWith('export * from')).length === domain.length);
ok('accounting domain owns ledger builder', /export function buildLedger/.test(read('src/business/domain/accounting.js')));
ok('reports domain owns financial reports', /export function incomeStatement/.test(read('src/business/domain/reports.js')) && /export function balanceSheet/.test(read('src/business/domain/reports.js')));
ok('stock domain owns inventory calculations', /export const stockValue/.test(read('src/business/domain/stock.js')) && /export const lowStock/.test(read('src/business/domain/stock.js')));
ok('payroll domain owns payslip calculation', /export function calcPayslip/.test(read('src/business/domain/payroll.js')));
ok('assets domain owns depreciation', /export function depreciationSchedule/.test(read('src/business/domain/assets.js')));
ok('sales domain owns POS state transitions', /export function applySale/.test(read('src/business/domain/sales.js')) && /export function applyVoid/.test(read('src/business/domain/sales.js')));
ok('existing business UI still imports stable facade', /from ['"]\.\/bizLogic\.js['"]/.test(read('src/business/BusinessView.jsx')) && /from ['"]\.\/bizLogic\.js['"]/.test(read('src/business/BizPOS.jsx')));
ok('no business UI import was forced onto new deep paths', !/from ['"].*\/domain\//.test(read('src/business/BusinessView.jsx') + read('src/business/BizPOS.jsx') + read('src/business/BizStock.jsx') + read('src/business/BizPayroll.jsx') + read('src/business/BizAssets.jsx') + read('src/business/BizReports.jsx')));
console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

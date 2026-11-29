// Uji HPP Produksi: BBB + BTKL + BOP, saran harga jual, dan pemasangan fitur ke aplikasi.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hppCalc, hppLineTotal, suggestPrice, unitProfit, cleanLines, blankLine, hppRecords } from '../src/business/bizLogic.js';

let pass = 0;
const t = (name, fn) => { fn(); pass += 1; console.log('ok  -', name); };
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const rec = {
  materials: [{ name: 'Tepung', qty: 2, price: 12000 }, { name: 'Cokelat', qty: 0.5, price: 80000 }], // 24.000 + 40.000
  labor: [{ name: 'Koki', qty: 3, price: 15000 }], // 45.000
  overhead: [{ name: 'Gas & listrik', qty: 1, price: 20000 }, { name: 'Kemasan', qty: 10, price: 1000 }], // 20.000 + 10.000
  outputQty: 10,
};

t('subtotal baris = jumlah × harga; nilai negatif/rusak dianggap 0', () => {
  assert.equal(hppLineTotal({ qty: 2, price: 12000 }), 24000);
  assert.equal(hppLineTotal({ qty: '2,5', price: 100 }), 0); // koma bukan angka JS -> 0, tidak NaN
  assert.equal(hppLineTotal({ qty: -3, price: 100 }), 0);
  assert.equal(hppLineTotal(null), 0);
});

t('HPP = BBB + BTKL + BOP dan HPP per unit', () => {
  const c = hppCalc(rec);
  assert.equal(c.bbb, 64000);
  assert.equal(c.btkl, 45000);
  assert.equal(c.bop, 30000);
  assert.equal(c.total, 139000);
  assert.equal(c.total, c.bbb + c.btkl + c.bop);
  assert.equal(c.perUnit, 13900);
  assert.equal(c.prime, 109000);
  assert.equal(c.conversion, 75000);
  assert.ok(Math.abs(c.share.bbb + c.share.btkl + c.share.bop - 100) < 1e-9);
});

t('hasil produksi 0 / kosong: per unit 0, tidak NaN atau Infinity', () => {
  assert.equal(hppCalc({ ...rec, outputQty: 0 }).perUnit, 0);
  assert.equal(hppCalc({ ...rec, outputQty: '' }).perUnit, 0);
  const empty = hppCalc({});
  assert.equal(empty.total, 0);
  assert.deepEqual(empty.share, { bbb: 0, btkl: 0, bop: 0 });
});

t('saran harga jual: margin dari harga jual vs markup dari HPP', () => {
  assert.equal(suggestPrice(13900, 30, 'margin'), Math.round(13900 / 0.7));
  assert.equal(suggestPrice(13900, 30, 'markup'), Math.round(13900 * 1.3));
  assert.equal(suggestPrice(10000, 50, 'margin'), 20000);
  assert.equal(suggestPrice(10000, 100, 'margin'), 0); // margin 100% tidak terdefinisi
  assert.equal(suggestPrice(10000, 150, 'margin'), 0);
  assert.equal(suggestPrice(0, 30), 0);
  assert.equal(suggestPrice(10000, 100, 'markup'), 20000); // markup 100% valid
});

t('laba per unit & margin aktual', () => {
  const u = unitProfit(20000, 13900);
  assert.equal(u.profit, 6100);
  assert.ok(Math.abs(u.marginPct - 30.5) < 1e-9);
  assert.equal(unitProfit(0, 100).marginPct, 0);
});

t('cleanLines membuang baris kosong dan mengubah ke angka', () => {
  const out = cleanLines([blankLine(), { name: ' Gula ', qty: '2', price: '15000' }, { name: '', qty: '1', price: '500' }]);
  assert.equal(out.length, 2);
  assert.deepEqual(out[0], { name: 'Gula', qty: 2, price: 15000 });
  assert.equal(typeof out[1].price, 'number');
  assert.deepEqual(cleanLines(undefined), []);
});

t('hppRecords aman untuk data lama tanpa kunci hppRecords', () => {
  assert.deepEqual(hppRecords({}), []);
  assert.deepEqual(hppRecords(null), []);
  assert.equal(hppRecords({ hppRecords: [{ id: 'x' }] }).length, 1);
});

t('fitur terpasang: tab, rute, menu, header sendiri, dan restore', () => {
  assert.ok(/id: 'biz_hpp'/.test(read('src/business/BusinessView.jsx')), 'tab biz_hpp');
  assert.ok(/section === 'biz_hpp'/.test(read('src/business/BusinessView.jsx')), 'render biz_hpp');
  const app = read('src/App.jsx');
  assert.ok(/case 'biz_hpp':/.test(app), 'case biz_hpp di renderModule');
  assert.ok(/'biz_hpp', 'biz_payroll'/.test(app), 'biz_hpp di ownHeader');
  assert.ok(/id: 'biz_hpp'/.test(read('src/ewallet/services.js')), 'item Menu');
  assert.ok(/'hppRecords'/.test(read('src/features/restoreGuard.js')), 'ringkasan restore');
});

console.log(`${pass} lulus, 0 gagal`);

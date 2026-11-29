import { n } from './common.js';

// ---------- HPP Produksi: BBB + BTKL + BOP ----------
// Harga Pokok Produksi = Biaya Bahan Baku (BBB) + Biaya Tenaga Kerja Langsung (BTKL)
//                        + Biaya Overhead Pabrik (BOP).
// Setiap baris biaya: { name, qty, price } -> subtotal = qty × price.
// Untuk biaya tetap (mis. listrik Rp 50.000) cukup isi qty = 1.

export const hppLineTotal = (line) => Math.max(0, n(line?.qty)) * Math.max(0, n(line?.price));
export const hppSum = (lines) => (Array.isArray(lines) ? lines : []).reduce((s, l) => s + hppLineTotal(l), 0);

// rec: { materials, labor, overhead, outputQty }
export function hppCalc(rec = {}) {
  const bbb = hppSum(rec.materials);
  const btkl = hppSum(rec.labor);
  const bop = hppSum(rec.overhead);
  const total = bbb + btkl + bop;
  const out = n(rec.outputQty);
  return {
    bbb,
    btkl,
    bop,
    total,
    outputQty: out,
    perUnit: out > 0 ? total / out : 0,
    // Biaya prima = BBB + BTKL; biaya konversi = BTKL + BOP (istilah standar akuntansi biaya)
    prime: bbb + btkl,
    conversion: btkl + bop,
    share: total > 0 ? { bbb: (bbb / total) * 100, btkl: (btkl / total) * 100, bop: (bop / total) * 100 } : { bbb: 0, btkl: 0, bop: 0 },
  };
}

// Harga jual yang disarankan.
// 'margin' : margin dari harga jual -> harga = HPP / (1 - m). Margin harus < 100%.
// 'markup' : markup dari HPP        -> harga = HPP × (1 + m).
export function suggestPrice(perUnit, pct, mode = 'margin') {
  const cost = Math.max(0, n(perUnit));
  const p = Math.max(0, n(pct)) / 100;
  if (cost <= 0) return 0;
  if (mode === 'markup') return Math.round(cost * (1 + p));
  if (p >= 1) return 0;
  return Math.round(cost / (1 - p));
}

// Laba per unit & persentase margin aktual terhadap harga jual tertentu.
export function unitProfit(price, perUnit) {
  const pr = n(price);
  const profit = pr - n(perUnit);
  return { profit, marginPct: pr > 0 ? (profit / pr) * 100 : 0, markupPct: n(perUnit) > 0 ? (profit / n(perUnit)) * 100 : 0 };
}

export const blankLine = () => ({ name: '', qty: '1', price: '' });

// Bersihkan baris sebelum disimpan: buang baris kosong, ubah ke angka.
export const cleanLines = (lines) =>
  (Array.isArray(lines) ? lines : [])
    .filter((l) => String(l?.name || '').trim() || n(l?.price) > 0)
    .map((l) => ({ name: String(l.name || '').trim(), qty: Math.max(0, n(l.qty)), price: Math.max(0, n(l.price)) }));

export const hppRecords = (data) => (Array.isArray(data?.hppRecords) ? data.hppRecords : []);

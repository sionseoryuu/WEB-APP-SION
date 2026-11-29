import { CAT, bizData, n, newId, OPEN, withBizCategories, monthRange, thisMonthKey, rp } from './common.js';
import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';


// ---------- Teks (struk, slip, laporan) ----------
// `rp` diimpor dari common.js (satu-satunya definisi; sebelumnya ganda -> impor ambigu di bizLogic.js)

export function receiptText(sale, pos, shopFallback = '') {
  const L = [];
  L.push((pos.shopName || shopFallback || 'TOKO').toUpperCase());
  if (pos.address) L.push(pos.address);
  if (pos.phone) L.push(`Telp ${pos.phone}`);
  L.push('--------------------------------');
  L.push(`${sale.no}  ${sale.date} ${sale.time || ''}`.trim());
  if (sale.customer) L.push(`Pelanggan: ${sale.customer}`);
  L.push('--------------------------------');
  (sale.items || []).forEach((it) => {
    L.push(it.name);
    L.push(`  ${it.qty} x ${rp(it.price)} = ${rp(it.qty * it.price)}`);
  });
  L.push('--------------------------------');
  L.push(`Subtotal   ${rp(sale.subtotal)}`);
  if (n(sale.discount)) L.push(`Diskon    -${rp(sale.discount)}`);
  if (n(sale.tax)) L.push(`${pos.taxLabel || 'Pajak'} ${n(sale.taxPct)}%  ${rp(sale.tax)}`);
  L.push(`TOTAL      ${rp(sale.total)}`);
  if (sale.credit) L.push('BON — BELUM LUNAS');
  else L.push(`Bayar (${sale.method})  ${rp(sale.paid)}`);
  if (n(sale.change)) L.push(`Kembali    ${rp(sale.change)}`);
  L.push('--------------------------------');
  if (pos.footer) L.push(pos.footer);
  return L.join('\n');
}

export function payslipText(p, shop = '') {
  const L = [];
  L.push(`SLIP GAJI — ${shop}`.trim());
  L.push(`Periode : ${p.month}`);
  L.push(`Nama    : ${p.employeeName}${p.role ? ` (${p.role})` : ''}`);
  L.push('--------------------------------');
  L.push(`Gaji pokok    ${rp(p.base)}${p.days ? ` (${p.days} hari)` : ''}`);
  if (n(p.allowance)) L.push(`Tunjangan     ${rp(p.allowance)}`);
  if (n(p.overtime)) L.push(`Lembur        ${rp(p.overtime)}`);
  if (n(p.bonus)) L.push(`Bonus         ${rp(p.bonus)}`);
  L.push(`Gaji kotor    ${rp(p.gross)}`);
  if (n(p.bpjs)) L.push(`Pot. BPJS/Pajak -${rp(p.bpjs)}`);
  if (n(p.other)) L.push(`Pot. lain/kasbon -${rp(p.other)}`);
  L.push('--------------------------------');
  L.push(`DITERIMA      ${rp(p.net)}`);
  L.push(`Dibayar       ${p.date}`);
  return L.join('\n');
}

export function reportText({ title, shop, period, lines }) {
  return [`${title} — ${shop}`.trim(), period, '--------------------------------', ...lines].join('\n');
}

export const csvEscape = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (rows) => rows.map((r) => r.map(csvEscape).join(',')).join('\n');


import { CAT, bizData, n, newId, OPEN, withBizCategories, monthRange, thisMonthKey } from './common.js';
import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';


// ---------- Arus kas (metode langsung) ----------
// Hanya kas yang benar-benar bergerak: penjualan tunai, penerimaan piutang, biaya, gaji, pembelian aset, dll.
// Pindah antar-rekening sendiri (transfer) tidak dihitung karena tidak mengubah total kas.
export function cashFlow(data, { from, to, lang = 'id' }) {
  const opening0 = data.accounts.reduce((s, a) => s + n(a.initialBalance), 0);
  const delta = (tx) => {
    const amt = n(tx.amount);
    if (tx.type === 'income') return amt;
    if (tx.type === 'expense') return -amt;
    if (tx.type === 'transfer' && !tx.toAccountId) return -amt; // ke dana cadangan
    return 0;
  };
  let opening = opening0;
  const groups = { opIn: {}, opOut: {}, invOut: {}, invIn: {} };
  const add = (g, label, v) => {
    g[label] = (g[label] || 0) + v;
  };
  data.transactions.forEach((tx) => {
    const d = delta(tx);
    if (!d) return;
    if (tx.date < from) {
      opening += d;
      return;
    }
    if (tx.date > to) return;
    if (tx.type === 'income') {
      add(groups.opIn, tx.biz === 'ar_collect' ? 'Penerimaan piutang' : tx.category === CAT.sale ? 'Penjualan' : `Pendapatan — ${catName(tx.category, lang)}`, d);
    } else if (tx.type === 'expense') {
      if (tx.biz === 'asset_buy') add(groups.invOut, 'Pembelian aset tetap', -d);
      else if (tx.category === 'Investments') add(groups.invOut, 'Investasi', -d);
      else if (tx.biz === 'stock_buy' || tx.category === CAT.stock) add(groups.opOut, 'Pembelian stok / barang dagang', -d);
      else if (tx.biz === 'payroll') add(groups.opOut, 'Gaji karyawan (bersih)', -d);
      else if (tx.category === CAT.remit) add(groups.opOut, 'Setoran potongan gaji (BPJS/pajak)', -d);
      else add(groups.opOut, `Beban — ${catName(tx.category, lang)}`, -d);
    } else {
      add(groups.invOut, 'Dana cadangan / tabungan', -d);
    }
  });
  const rows = (g) => Object.entries(g).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
  const sum = (g) => Object.values(g).reduce((s, v) => s + v, 0);
  const operatingIn = rows(groups.opIn);
  const operatingOut = rows(groups.opOut);
  const investingOut = rows(groups.invOut);
  const netOperating = sum(groups.opIn) - sum(groups.opOut);
  const netInvesting = -sum(groups.invOut);
  const net = netOperating + netInvesting;
  return { opening, operatingIn, operatingOut, investingOut, netOperating, netInvesting, net, closing: opening + net };
}


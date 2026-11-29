import { CAT, bizData, n, newId, OPEN, withBizCategories, monthRange, thisMonthKey } from './common.js';
import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';

import { buildLedger, sumLines, sortRows } from './accounting.js';
// ---------- Laporan ----------
export function incomeStatement(data, { from, to, lang = 'id' }) {
  const ledger = buildLedger(data, lang);
  const bal = sumLines(ledger, { from, to });
  const pick = (cls, sign) =>
    [...ledger.accts.values()]
      .filter((a) => a.cls === cls)
      .map((a) => {
        const v = bal.get(a.id) || { dr: 0, cr: 0 };
        return { id: a.id, name: a.name, amount: sign > 0 ? v.cr - v.dr : v.dr - v.cr };
      })
      .filter((r) => Math.round(r.amount) !== 0)
      .sort((x, y) => y.amount - x.amount);
  const revenue = pick('rev', 1);
  const cogs = pick('cogs', -1);
  const expenses = pick('exp', -1);
  const totalRevenue = revenue.reduce((s, r) => s + r.amount, 0);
  const totalCogs = cogs.reduce((s, r) => s + r.amount, 0);
  const totalExpense = expenses.reduce((s, r) => s + r.amount, 0);
  const grossProfit = totalRevenue - totalCogs;
  const netProfit = grossProfit - totalExpense;
  return {
    revenue, cogs, expenses, totalRevenue, totalCogs, totalExpense, grossProfit, netProfit,
    margin: totalRevenue ? (netProfit / totalRevenue) * 100 : 0,
    grossMargin: totalRevenue ? (grossProfit / totalRevenue) * 100 : 0,
  };
}

export function trialBalance(data, { to, lang = 'id' }) {
  const ledger = buildLedger(data, lang);
  const bal = sumLines(ledger, { to });
  const rows = sortRows(
    [...ledger.accts.values()].map((a) => {
      const v = bal.get(a.id) || { dr: 0, cr: 0 };
      const net = v.dr - v.cr;
      return { ...a, debit: net > 0 ? net : 0, credit: net < 0 ? -net : 0 };
    }).filter((r) => Math.round(r.debit) !== 0 || Math.round(r.credit) !== 0)
  );
  const totalDebit = rows.reduce((s, r) => s + r.debit, 0);
  const totalCredit = rows.reduce((s, r) => s + r.credit, 0);
  return { rows, totalDebit, totalCredit, balanced: Math.abs(totalDebit - totalCredit) < 1 };
}

export function balanceSheet(data, { to, lang = 'id' }) {
  const ledger = buildLedger(data, lang);
  const bal = sumLines(ledger, { to });
  const val = (a, sign) => {
    const v = bal.get(a.id) || { dr: 0, cr: 0 };
    return sign > 0 ? v.dr - v.cr : v.cr - v.dr;
  };
  const list = (cls, sign) =>
    sortRows([...ledger.accts.values()].filter((a) => a.cls === cls))
      .map((a) => ({ id: a.id, name: a.name, amount: val(a, sign) }))
      .filter((r) => Math.round(r.amount) !== 0);
  const assets = list('asset', 1);
  const liabilities = list('liab', -1);
  const equity = list('equity', -1);
  const profit = [...ledger.accts.values()].reduce((s, a) => {
    if (a.cls === 'rev') return s + val(a, -1);
    if (a.cls === 'cogs' || a.cls === 'exp') return s - val(a, 1);
    return s;
  }, 0);
  equity.push({ id: 'profit', name: 'Laba (Rugi) Berjalan', amount: profit });
  const totalAssets = assets.reduce((s, r) => s + r.amount, 0);
  const totalLiab = liabilities.reduce((s, r) => s + r.amount, 0);
  const totalEquity = equity.reduce((s, r) => s + r.amount, 0);
  return { assets, liabilities, equity, totalAssets, totalLiab, totalEquity, balanced: Math.abs(totalAssets - totalLiab - totalEquity) < 1 };
}

export function salesSummary(data, { from, to }) {
  const b = bizData(data);
  const txIds = new Set(data.transactions.map((t) => t.id));
  const list = b.sales.filter((s) => (s.credit || txIds.has(s.txId)) && s.date >= from && s.date <= to);
  const byProduct = {};
  const byMethod = {};
  const byDay = {};
  let revenue = 0;
  let discount = 0;
  let tax = 0;
  let cogs = 0;
  list.forEach((s) => {
    revenue += n(s.total);
    discount += n(s.discount);
    tax += n(s.tax);
    byMethod[s.method] = (byMethod[s.method] || 0) + n(s.total);
    byDay[s.date] = (byDay[s.date] || 0) + n(s.total);
    (s.items || []).forEach((it) => {
      const k = it.name;
      byProduct[k] = byProduct[k] || { name: k, qty: 0, revenue: 0 };
      byProduct[k].qty += n(it.qty);
      byProduct[k].revenue += n(it.price) * n(it.qty);
      if (it.tracked) cogs += n(it.cost) * n(it.qty);
    });
  });
  return {
    count: list.length, revenue, discount, tax, cogs,
    avg: list.length ? revenue / list.length : 0,
    top: Object.values(byProduct).sort((a, c) => c.qty - a.qty).slice(0, 8),
    byMethod: Object.entries(byMethod).sort((a, c) => c[1] - a[1]),
    byDay,
    list,
  };
}


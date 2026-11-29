import { accountBalances } from './accounts.js';
const n = (v) => (Number.isFinite(+v) ? +v : 0);
const openOf = (d) => Math.max(0, n(d.totalAmount) - n(d.paidAmount));
export function netWorth(data) {
  const cash = Object.values(accountBalances(data)).reduce((s, v) => s + v, 0);
  const investments = (data.investments || []).reduce((s, i) => s + n(i.currentValue), 0);
  const vault = (data.savingsGoals || []).reduce((s, g) => s + (g.contributions || []).reduce((x, c) => x + (c.accountId ? n(c.amount) : 0), 0), 0);
  const receivable = (data.debts || []).filter((d) => d.kind !== 'debt').reduce((s, d) => s + openOf(d), 0);
  const debt = (data.debts || []).filter((d) => d.kind === 'debt').reduce((s, d) => s + openOf(d), 0);
  const appNetWorth = cash + investments + vault;
  return { cash, investments, vault, receivable, debt, appNetWorth, netWorth: appNetWorth + receivable - debt };
}

export function allocation(nw) {
  const parts = [['cash', nw.cash], ['investments', nw.investments], ['vault', nw.vault], ['receivable', nw.receivable]].filter(([, v]) => v > 0);
  const total = parts.reduce((s, [, v]) => s + v, 0);
  return parts.map(([key, value]) => ({ key, value, pct: total ? (value / total) * 100 : 0 }));
}

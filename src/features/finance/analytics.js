const n = (v) => (Number.isFinite(+v) ? +v : 0);

export function monthlySeries(txs, endKey, count = 6) {
  const [y, m] = endKey.split('-').map(Number);
  const out = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(y, m - 1 - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const mt = (txs || []).filter((t) => String(t.date).startsWith(key));
    const income = mt.filter((t) => t.type === 'income').reduce((s, t) => s + n(t.amount), 0);
    const expense = mt.filter((t) => t.type === 'expense').reduce((s, t) => s + n(t.amount), 0);
    out.push({ key, income, expense, net: income - expense });
  }
  return out;
}

export function healthScore({ income, expense, liquid, monthlyDebtPayment }) {
  if (!(income > 0)) return null;
  const savingsRate = (income - expense) / income;
  const runway = expense > 0 ? liquid / expense : 6;
  const dti = n(monthlyDebtPayment) / income;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const s = 40 * clamp(savingsRate / 0.2) + 35 * clamp(runway / 6) + 25 * clamp(1 - dti / 0.4);
  return Math.round(s);
}

const n = (v) => (Number.isFinite(+v) ? +v : 0);

export const openDebtAmount = (d) => Math.max(0, n(d.totalAmount) - n(d.paidAmount));

export function payoffSimulation(balance, monthlyPayment, annualRate = 0, maxMonths = 600) {
  let b = n(balance), months = 0, interest = 0;
  const r = n(annualRate) / 100 / 12;
  if (b <= 0) return { months: 0, totalInterest: 0, feasible: true };
  if (monthlyPayment <= b * r) return { months: Infinity, totalInterest: Infinity, feasible: false };
  while (b > 0.005 && months < maxMonths) {
    const i = b * r; interest += i;
    b = b + i - Math.min(monthlyPayment, b + i); months++;
  }
  return { months, totalInterest: Math.round(interest * 100) / 100, feasible: months < maxMonths };
}

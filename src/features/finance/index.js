export { accountBalances } from './accounts.js';
export { monthlySeries, healthScore } from './analytics.js';
export { openDebtAmount, payoffSimulation } from './debt.js';
export { goalProgress } from './goals.js';
export { subscriptionTotals } from './subscriptions.js';
export { netWorth, allocation } from './netWorth.js';

export function buildFinanceDerived(data, currentMonth, lang = 'id') {
  const accountBalances = {};
  (data.accounts || []).forEach((a) => { accountBalances[a.id] = Number(a.initialBalance) || 0; });
  (data.transactions || []).forEach((tx) => {
    if (tx.type === 'income') {
      if (accountBalances[tx.accountId] !== undefined) accountBalances[tx.accountId] += tx.amount;
    } else if (tx.type === 'expense') {
      if (accountBalances[tx.accountId] !== undefined) accountBalances[tx.accountId] -= tx.amount;
    } else if (tx.type === 'transfer') {
      if (accountBalances[tx.accountId] !== undefined) accountBalances[tx.accountId] -= tx.amount;
      if (tx.toAccountId && accountBalances[tx.toAccountId] !== undefined) accountBalances[tx.toAccountId] += tx.amount;
    }
  });
  const walletNetWorth = Object.values(accountBalances).reduce((s, v) => s + v, 0);
  const totalInvestmentValue = (data.investments || []).reduce((s, inv) => s + (Number(inv.currentValue) || 0), 0);
  const totalVaultLinked = (data.savingsGoals || []).reduce((sum, sg) => sum + sg.contributions.reduce((s, c) => s + (c.accountId ? Number(c.amount) || 0 : 0), 0), 0);
  const totalNetWorth = walletNetWorth + totalInvestmentValue + totalVaultLinked;
  const monthTxs = (data.transactions || []).filter((tx) => String(tx.date).startsWith(currentMonth));
  const monthlyIncome = monthTxs.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
  const monthlyExpenses = monthTxs.filter((tx) => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
  const catMap = {};
  monthTxs.filter((tx) => tx.type === 'expense').forEach((tx) => { catMap[tx.category] = (catMap[tx.category] || 0) + tx.amount; });
  const categoryBreakdown = Object.entries(catMap).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  const budgets = (data.budgets || []).filter((b) => !b.month || b.month <= currentMonth).reduce((map, b) => { if (!map[b.category] || b.month > map[b.category].month) map[b.category] = b; return map; }, {});
  const currentBudgets = Object.values(budgets);
  const totalBudgetLimit = currentBudgets.reduce((s, b) => s + b.limit, 0);
  const totalBudgetSpent = currentBudgets.reduce((s, b) => s + (catMap[b.category] || 0), 0);
  const totalBudgetRemaining = totalBudgetLimit - totalBudgetSpent;
  const budgetUtilizationPct = totalBudgetLimit > 0 ? (totalBudgetSpent / totalBudgetLimit) * 100 : 0;
  const monthKeys = [...new Set((data.transactions || []).map((tx) => String(tx.date).slice(0, 7)))].sort();
  const monthlySeries = (monthKeys.length ? monthKeys : [currentMonth]).map((mk) => {
    const txs = (data.transactions || []).filter((tx) => String(tx.date).startsWith(mk));
    const inc = txs.filter((tx) => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
    const exp = txs.filter((tx) => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
    const [y, m] = mk.split('-').map(Number);
    const label = new Date(y, m - 1, 1).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { month: 'short' });
    return { month: mk, label, income: inc, expenses: exp };
  });
  const totalMilestones = (data.goals || []).reduce((s, g) => s + (g.milestones || []).length, 0);
  const completedMilestones = (data.goals || []).reduce((s, g) => s + (g.milestones || []).filter((m) => m.completed).length, 0);
  return { accountBalances, walletNetWorth, totalInvestmentValue, totalVaultLinked, totalNetWorth, monthlyIncome, monthlyExpenses, categoryBreakdown, totalBudgetLimit, totalBudgetSpent, totalBudgetRemaining, budgetUtilizationPct, monthlySeries, overallGoalPct: totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0 };
}

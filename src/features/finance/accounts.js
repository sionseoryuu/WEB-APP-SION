const n = (v) => (Number.isFinite(+v) ? +v : 0);

export function accountBalances(data) {
  const bal = {};
  (data.accounts || []).forEach((a) => { bal[a.id] = n(a.initialBalance); });
  (data.transactions || []).forEach((t) => {
    const amt = n(t.amount);
    if (t.type === 'income' && t.accountId in bal) bal[t.accountId] += amt;
    else if (t.type === 'expense' && t.accountId in bal) bal[t.accountId] -= amt;
    else if (t.type === 'transfer') {
      if (t.accountId in bal) bal[t.accountId] -= amt;
      if (t.toAccountId && t.toAccountId in bal) bal[t.toAccountId] += amt;
    }
  });
  return bal;
}

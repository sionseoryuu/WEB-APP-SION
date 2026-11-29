const n = (v) => (Number.isFinite(+v) ? +v : 0);
export function subscriptionTotals(subs) {
  const act = (subs || []).filter((s) => s.active !== false);
  const monthly = act.reduce((s, x) => s + (x.cycle === 'yearly' ? n(x.price) / 12 : n(x.price)), 0);
  return { monthly: Math.round(monthly), yearly: Math.round(monthly * 12), count: act.length };
}

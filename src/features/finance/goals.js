const n = (v) => (Number.isFinite(+v) ? +v : 0);
export function goalProgress(goal) {
  const saved = (goal.contributions || []).reduce((s, c) => s + n(c.amount), 0);
  const target = n(goal.target);
  return { saved, pct: target > 0 ? Math.min(100, (saved / target) * 100) : 0, remaining: Math.max(0, target - saved) };
}

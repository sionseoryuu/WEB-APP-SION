import { CAT, bizData, n, newId, OPEN, withBizCategories, monthRange, thisMonthKey } from './common.js';
import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';


// ---------- Aset tetap & penyusutan ----------
const today0 = () => todayYmd();
const lastDayOf = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return `${ym}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`;
};
const addMonths = (ym, k) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + k, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

// Jadwal penyusutan garis lurus: bulan perolehan dihitung penuh, berhenti saat umur manfaat habis
// atau nilai buku mencapai nilai sisa. life=0 berarti tidak disusutkan (mis. tanah).
export function depreciationSchedule(a, untilYmd) {
  const life = Math.floor(n(a.lifeMonths));
  const cost = n(a.cost);
  const base = cost - n(a.salvage);
  if (!(life > 0) || !(base > 0) || !a.date) return [];
  const start = a.date.slice(0, 7);
  const lastMonth = untilYmd.slice(0, 7);
  const monthly = base / life;
  const out = [];
  let acc = 0;
  for (let i = 0; i < life; i += 1) {
    const ym = addMonths(start, i);
    if (ym > lastMonth) break;
    const amt = i === life - 1 ? Math.round(base - acc) : Math.round(monthly);
    acc += amt;
    out.push({ date: lastDayOf(ym), amount: amt });
  }
  return out;
}

export function assetSummary(a, asOf = todayYmd()) {
  const sched = depreciationSchedule(a, asOf);
  const accumulated = sched.filter((d) => d.date <= lastDayOf(asOf.slice(0, 7))).reduce((s, d) => s + d.amount, 0);
  const life = Math.floor(n(a.lifeMonths));
  return {
    accumulated,
    bookValue: n(a.cost) - accumulated,
    monthly: life > 0 ? Math.round((n(a.cost) - n(a.salvage)) / life) : 0,
    monthsLeft: life > 0 ? Math.max(0, life - sched.length) : 0,
    fullyDepreciated: life > 0 && sched.length >= life,
  };
}


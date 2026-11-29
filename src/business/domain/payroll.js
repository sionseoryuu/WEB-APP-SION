import { CAT, bizData, n, newId, OPEN, withBizCategories, monthRange, thisMonthKey } from './common.js';
import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';


// ---------- Gaji ----------
export function calcPayslip(emp, input = {}) {
  const days = n(input.days);
  const base = emp.type === 'daily' ? n(emp.baseSalary) * days : n(emp.baseSalary);
  const allowance = n(emp.allowance);
  const overtime = n(input.overtime);
  const bonus = n(input.bonus);
  const gross = base + allowance + overtime + bonus;
  const bpjs = Math.round(((n(emp.deductPct) / 100) * (base + allowance)));
  const other = n(input.otherDeduction);
  const deduction = bpjs + other;
  return { base, allowance, overtime, bonus, gross, bpjs, other, deduction, net: Math.max(0, gross - deduction), days };
}

export const payrollKey = (empId, month) => `${empId}:${month}`;


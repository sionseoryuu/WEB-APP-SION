import { CAT, bizData, n, newId, OPEN, withBizCategories, monthRange, thisMonthKey } from './common.js';
import { catName } from '../../ewallet/helpers.js';
import { todayYmd } from '../../features/dates.js';

import { depreciationSchedule } from './assets.js';
const today0 = () => todayYmd();
// ---------- Jurnal ----------
const CLS_ORDER = { asset: 1, liab: 2, equity: 3, rev: 4, cogs: 5, exp: 6 };

export function buildLedger(data, lang = 'id') {
  const b = bizData(data);
  const accts = new Map();
  const entries = [];
  const ensure = (id, name, cls) => {
    if (!accts.has(id)) accts.set(id, { id, name, cls });
    return id;
  };
  const kas = (accId) => {
    const a = data.accounts.find((x) => x.id === accId);
    return ensure(`kas:${accId}`, `Kas & Bank — ${a?.name || accId}`, 'asset');
  };
  const J = (date, memo, ...lines) => {
    const clean = lines.filter((l) => n(l[1]) !== 0 || n(l[2]) !== 0);
    if (clean.length) entries.push({ date: date || OPEN, memo, lines: clean });
  };
  const inv = () => ensure('inv', 'Persediaan Barang', 'asset');
  const cap = () => ensure('cap', 'Modal Pemilik', 'equity');
  const wh = () => ensure('wh', 'Utang Potongan Gaji (BPJS/Pajak)', 'liab');

  // Saldo awal rekening/kas
  data.accounts.forEach((a) => J(OPEN, 'Saldo awal', [kas(a.id), n(a.initialBalance), 0], [cap(), 0, n(a.initialBalance)]));

  const txIds = new Set(data.transactions.map((t) => t.id));

  data.transactions.forEach((tx) => {
    const amt = n(tx.amount);
    if (!amt) return;
    if (tx.type === 'income' && tx.biz === 'ar_collect') {
      // Penerimaan piutang dari penjualan kredit: kas bertambah, piutang berkurang (pendapatan sudah diakui saat bon dibuat)
      J(tx.date, tx.description, [kas(tx.accountId), amt, 0], [ensure('ar', 'Piutang Usaha', 'asset'), 0, amt]);
    } else if (tx.type === 'income') {
      const id = ensure(`rev:${tx.category}`, tx.category === CAT.sale ? 'Penjualan' : `Pendapatan — ${catName(tx.category, lang)}`, 'rev');
      J(tx.date, tx.description, [kas(tx.accountId), amt, 0], [id, 0, amt]);
    } else if (tx.type === 'expense') {
      let dr;
      if (tx.biz === 'stock_buy') dr = inv();
      else if (tx.biz === 'asset_buy') dr = ensure('fa', 'Aset Tetap (Harga Perolehan)', 'asset');
      else if (tx.biz === 'payroll') dr = ensure(`exp:${CAT.payroll}`, 'Beban Gaji Karyawan', 'exp');
      else if (tx.category === CAT.remit) dr = wh();
      else if (tx.category === CAT.stock) dr = ensure('purch', 'Pembelian Barang Dagang', 'cogs');
      else if (tx.category === 'Investments') dr = ensure('invest', 'Investasi', 'asset');
      else if (tx.category === 'Vault Allocation') dr = ensure('vault', 'Dana Cadangan / Tabungan', 'asset');
      else dr = ensure(`exp:${tx.category}`, `Beban — ${catName(tx.category, lang)}`, 'exp');
      J(tx.date, tx.description, [dr, amt, 0], [kas(tx.accountId), 0, amt]);
    } else if (tx.type === 'transfer') {
      if (tx.toAccountId) J(tx.date, tx.description, [kas(tx.toAccountId), amt, 0], [kas(tx.accountId), 0, amt]);
      else J(tx.date, tx.description, [ensure('vault', 'Dana Cadangan / Tabungan', 'asset'), amt, 0], [kas(tx.accountId), 0, amt]);
    }
  });

  // HPP dari penjualan kasir (hanya barang yang stoknya dilacak)
  b.sales.forEach((s) => {
    if (s.credit) {
      // Penjualan kredit (bon): pendapatan diakui sekarang, kas diterima nanti
      J(s.date, `Penjualan kredit ${s.no}`, [ensure('ar', 'Piutang Usaha', 'asset'), n(s.total), 0], [ensure(`rev:${CAT.sale}`, 'Penjualan', 'rev'), 0, n(s.total)]);
    } else if (!txIds.has(s.txId)) return;
    const cost = (s.items || []).reduce((a, it) => a + (it.tracked ? n(it.cost) * n(it.qty) : 0), 0);
    J(s.date, `HPP ${s.no}`, [ensure('cogs', 'Harga Pokok Penjualan (HPP)', 'cogs'), cost, 0], [inv(), 0, cost]);
  });

  // Stok awal & selisih stok
  b.stockMoves.forEach((m) => {
    const v = n(m.qty) * n(m.unitCost);
    if (m.kind === 'open') J(m.date, `Stok awal ${m.name || ''}`, [inv(), v, 0], [cap(), 0, v]);
    if (m.kind === 'adjust') {
      if (v < 0) J(m.date, `Selisih stok ${m.name || ''}`, [ensure(`exp:${CAT.stockLoss}`, 'Beban — Selisih Stok', 'exp'), -v, 0], [inv(), 0, -v]);
      else J(m.date, `Selisih stok ${m.name || ''}`, [inv(), v, 0], [ensure('rev:stockgain', 'Pendapatan — Selisih Stok', 'rev'), 0, v]);
    }
  });

  // Potongan gaji yang ditahan (belum disetor)
  b.payrolls.forEach((p) => {
    if (!txIds.has(p.txId)) return;
    const d = n(p.deduction);
    J(p.date, `Potongan gaji ${p.employeeName}`, [ensure(`exp:${CAT.payroll}`, 'Beban Gaji Karyawan', 'exp'), d, 0], [wh(), 0, d]);
  });

  // Aset tetap: perolehan (bila bukan dibeli lewat transaksi kas) + penyusutan garis lurus per bulan
  b.assets.forEach((a) => {
    const cost = n(a.cost);
    if (!cost) return;
    if (!a.txId || !txIds.has(a.txId)) J(a.date, `Aset ${a.name}`, [ensure('fa', 'Aset Tetap (Harga Perolehan)', 'asset'), cost, 0], [cap(), 0, cost]);
    depreciationSchedule(a, today0()).forEach((d) =>
      J(d.date, `Penyusutan ${a.name}`, [ensure('exp:depr', 'Beban Penyusutan', 'exp'), d.amount, 0], [ensure('accdep', 'Akumulasi Penyusutan', 'asset'), 0, d.amount])
    );
  });

  // Piutang & utang berjalan dari modul Utang (hanya bila laporan sampai hari ini)
  const today = todayYmd();
  (data.debts || []).forEach((d) => {
    if (d.saleId) return; // piutang dari penjualan kredit sudah dijurnal lewat penjualan & penerimaannya
    const left = Math.max(0, n(d.totalAmount) - n(d.paidAmount));
    if (!left) return;
    if (d.kind === 'receivable') J(OPEN, `Piutang ${d.counterparty || d.title}`, [ensure('ar', 'Piutang Usaha', 'asset'), left, 0], [cap(), 0, left], );
    else J(OPEN, `Utang ${d.counterparty || d.title}`, [cap(), left, 0], [ensure('ap', 'Utang Usaha / Cicilan', 'liab'), 0, left]);
  });

  return { entries, accts, today };
}

export const sumLines = (ledger, { from = '0000-00-00', to = '9999-99-99' }) => {
  const bal = new Map();
  ledger.entries.forEach((e) => {
    if (e.date < from || e.date > to) return;
    e.lines.forEach(([id, dr, cr]) => {
      const cur = bal.get(id) || { dr: 0, cr: 0 };
      cur.dr += n(dr);
      cur.cr += n(cr);
      bal.set(id, cur);
    });
  });
  return bal;
};

export const sortRows = (rows) =>
  rows.sort((a, b) => (CLS_ORDER[a.cls] - CLS_ORDER[b.cls]) || (a.id === 'rev:Penjualan' ? -1 : b.id === 'rev:Penjualan' ? 1 : 0) || a.name.localeCompare(b.name));


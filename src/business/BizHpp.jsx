import React, { useMemo, useState } from 'react';
import { Plus, Calculator, Trash2, Pencil, Tag } from 'lucide-react';
import { Btn, Empty, SelectField, Sheet, TextField } from '../features/ui.jsx';
import { bizData, blankLine, cleanLines, hppCalc, hppLineTotal, hppRecords, n, newId, rp, suggestPrice, unitProfit } from './bizLogic.js';
import { Row, SectionLabel, Stat } from './bizUi.jsx';
import { todayYmd } from '../features/dates.js';

const inputCls =
  'w-full rounded-xl bg-life-bg/90 border border-life-border/55 px-3 py-2.5 text-sm text-life-text placeholder-life-muted/50 focus:outline-none focus:border-life-accent transition-colors min-h-[44px]';

const blankForm = () => ({
  name: '', productId: '', outputQty: '1', outputUnit: 'pcs',
  lines: [blankLine()],
  marginPct: '30',
});

// Satu daftar komponen biaya (tanpa pembagian BBB/BTKL/BOP). `qty` = jumlah/jam, `price` = harga satuan/tarif.
const COST = {
  id_: 'Komponen biaya', en: 'Cost components',
  hintId: 'Semua biaya produksi: bahan, upah, kemasan, gas, listrik, dll. Untuk biaya tetap isi jumlah 1.',
  hintEn: 'All production costs: materials, wages, packaging, gas, power, etc. For a fixed cost use quantity 1.',
  nameId: 'mis. Tepung terigu', nameEn: 'e.g. Flour', qtyId: 'Jumlah', qtyEn: 'Quantity', priceId: 'Harga / satuan', priceEn: 'Unit price',
};

// Hitungan margin selalu dalam persen dari harga jual. Data lama berbasis markup dikonversi
// supaya harga jual yang disarankan hampir sama: margin = markup / (100 + markup).
const marginOf = (r) => {
  const pct = n(r?.marginPct ?? 30);
  return r?.marginMode === 'markup' ? Math.round((pct / (100 + pct)) * 1000) / 10 : pct;
};

export default function BizHpp({ data, setData, notify, askConfirm, lang, maskBalances }) {
  const L = (a, e) => (lang === 'id' ? a : e);
  const b = bizData(data);
  const records = hppRecords(data);
  const [form, setForm] = useState(null);
  const m = (v) => (maskBalances ? 'Rp ••••' : rp(v));

  const rows = useMemo(
    () => [...records].sort((x, y) => String(y.date || '').localeCompare(String(x.date || ''))).map((r) => ({ r, c: hppCalc(r) })),
    [records]
  );

  const F = form;
  const calc = useMemo(() => (F ? hppCalc({ materials: F.lines, outputQty: F.outputQty }) : null), [F]);
  const linked = F?.productId ? b.products.find((p) => p.id === F.productId) : null;
  const price = calc ? suggestPrice(calc.perUnit, F.marginPct, 'margin') : 0;
  const marginInvalid = F && n(F.marginPct) >= 100;
  const canSave = !!F && F.name.trim() && calc.total > 0 && n(F.outputQty) > 0;

  const set = (k, v) => setForm({ ...F, [k]: v });
  const setLine = (i, k, v) => set('lines', F.lines.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const addLine = () => set('lines', [...F.lines, blankLine()]);
  const delLine = (i) => set('lines', F.lines.length > 1 ? F.lines.filter((_, j) => j !== i) : [blankLine()]);

  const openEdit = (r) =>
    setForm({
      id: r.id, name: r.name || '', productId: r.productId || '', outputQty: String(r.outputQty ?? 1), outputUnit: r.outputUnit || 'pcs',
      lines: toForm([...(r.materials || []), ...(r.labor || []), ...(r.overhead || [])]),
      marginPct: String(marginOf(r)),
    });

  const save = () => {
    if (!canSave) return;
    const rec = {
      id: F.id || newId('hpp'), name: F.name.trim(), productId: F.productId || '', outputQty: n(F.outputQty), outputUnit: F.outputUnit.trim() || 'pcs',
      materials: cleanLines(F.lines), labor: [], overhead: [],
      marginMode: 'margin', marginPct: n(F.marginPct), date: todayYmd(),
    };
    setData((prev) => {
      const cur = hppRecords(prev);
      return { ...prev, hppRecords: F.id ? cur.map((x) => (x.id === F.id ? rec : x)) : [rec, ...cur] };
    });
    setForm(null);
    notify(L('Perhitungan HPP disimpan', 'COGM calculation saved'));
  };

  const remove = (r) =>
    askConfirm(L('Hapus Perhitungan', 'Delete Calculation'), L(`Hapus perhitungan HPP "${r.name}"? Harga modal produk tidak berubah.`, `Delete "${r.name}"? Product cost is not changed.`), () => {
      setData((prev) => ({ ...prev, hppRecords: hppRecords(prev).filter((x) => x.id !== r.id) }));
      setForm(null);
    });

  // Salin HPP per unit ke "Harga modal" produk (sama seperti mengubah Harga modal secara manual di Produk).
  const applyToProduct = (r, c) => {
    const p = b.products.find((x) => x.id === r.productId);
    if (!p) { notify(L('Produk tertaut tidak ditemukan', 'Linked product not found')); return; }
    const newCost = Math.round(c.perUnit);
    askConfirm(
      L('Terapkan ke Harga Modal', 'Apply to Product Cost'),
      L(
        `Harga modal "${p.name}" diubah dari ${rp(p.cost)} menjadi ${rp(newCost)} per ${r.outputUnit || 'unit'}. Berlaku untuk penjualan berikutnya; riwayat penjualan tidak berubah.`,
        `Cost of "${p.name}" changes from ${rp(p.cost)} to ${rp(newCost)} per ${r.outputUnit || 'unit'}. Applies to future sales; sales history is unchanged.`
      ),
      () => {
        setData((prev) => ({ ...prev, products: bizData(prev).products.map((x) => (x.id === p.id ? { ...x, cost: newCost } : x)) }));
        notify(L('Harga modal produk diperbarui', 'Product cost updated'));
      }
    );
  };

  const avg = rows.length ? rows.reduce((s, x) => s + x.c.perUnit, 0) / rows.length : 0;

  return (
    <div className="space-y-4 pb-6">
      <div className="grid grid-cols-2 gap-2.5">
        <Stat label={L('Perhitungan', 'Calculations')} value={String(rows.length)} />
        <Stat label={L('Rata-rata HPP / unit', 'Avg COGM / unit')} value={avg} masked={maskBalances} />
      </div>

      <Btn className="w-full" onClick={() => setForm(blankForm())}><Plus className="w-4 h-4" /> {L('Hitung HPP Baru', 'New COGM Calculation')}</Btn>

      <p className="text-xs text-life-muted">
        {L('HPP = total semua biaya produksi ÷ jumlah hasil produksi. Harga jual dihitung dari margin (%).', 'COGM = total production cost ÷ output quantity. Selling price is based on margin (%).')}
      </p>

      {rows.length === 0 ? (
        <Empty icon={Calculator} title={L('Belum ada perhitungan HPP', 'No calculations yet')} text={L('Hitung biaya produksi per unit, lalu terapkan ke harga modal produk dan tentukan harga jual.', 'Work out production cost per unit, apply it to product cost and set a selling price.')}>
          <Btn onClick={() => setForm(blankForm())}><Plus className="w-4 h-4" /> {L('Hitung HPP', 'Calculate')}</Btn>
        </Empty>
      ) : (
        rows.map(({ r, c }) => {
          const p = r.productId ? b.products.find((x) => x.id === r.productId) : null;
          return (
            <div key={r.id} className="rounded-2xl bg-life-surface border border-life-border/40 p-4 space-y-2">
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-life-text truncate">{r.name}</p>
                  <p className="text-[11px] text-life-muted truncate">{r.date}{p ? ` · ${p.name}` : ''} · {n(r.outputQty)} {r.outputUnit}</p>
                </div>
                <button onClick={() => openEdit(r)} className="p-2 rounded-xl bg-life-bg text-life-soft shrink-0" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Stat label={L('Total HPP', 'Total COGM')} value={c.total} masked={maskBalances} />
                <Stat label={`${L('HPP / ', 'COGM / ')}${r.outputUnit || 'unit'}`} value={c.perUnit} masked={maskBalances} tone="pos" />
              </div>
              {c.perUnit > 0 && marginOf(r) < 100 && (() => {
                const mp = marginOf(r);
                const sp = suggestPrice(c.perUnit, mp, 'margin');
                return (
                  <p className="text-[11px] text-life-muted tabular-nums break-words">
                    {L('Margin', 'Margin')} {mp.toFixed(1)}% → {L('harga jual', 'price')} {m(sp)} · {L('laba', 'profit')} {m(sp - c.perUnit)} / {r.outputUnit || 'unit'}
                  </p>
                );
              })()}
              {p && (
                <Btn variant="secondary" size="sm" className="w-full" onClick={() => applyToProduct(r, c)}>
                  <Tag className="w-3.5 h-3.5" /> {L('Terapkan ke harga modal produk', 'Apply to product cost')}
                </Btn>
              )}
            </div>
          );
        })
      )}

      <Sheet open={!!F} onClose={() => setForm(null)} wide closeLabel={L('Tutup', 'Close')} title={F?.id ? L('Ubah Perhitungan HPP', 'Edit COGM') : L('Hitung HPP', 'Calculate COGM')}>
        {F && (
          <>
            <TextField label={L('Nama perhitungan', 'Name')} value={F.name} onChange={(e) => set('name', e.target.value)} placeholder={L('mis. Brownies 1 loyang', 'e.g. Brownies, 1 tray')} />
            <SelectField label={L('Tautkan ke produk (opsional)', 'Link to product (optional)')} value={F.productId} onChange={(e) => set('productId', e.target.value)}>
              <option value="">{L('— Tanpa tautan —', '— None —')}</option>
              {b.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </SelectField>
            <div className="grid grid-cols-2 gap-3">
              <TextField label={L('Jumlah hasil produksi', 'Output quantity')} type="number" inputMode="decimal" min="0" value={F.outputQty} onChange={(e) => set('outputQty', e.target.value)} />
              <TextField label={L('Satuan', 'Unit')} value={F.outputUnit} onChange={(e) => set('outputUnit', e.target.value)} />
            </div>

            <div className="rounded-2xl border border-life-border/40 p-3 space-y-2.5">
              <div>
                <p className="text-sm font-semibold text-life-text">{L(COST.id_, COST.en)}</p>
                <p className="text-[11px] text-life-muted mt-0.5">{L(COST.hintId, COST.hintEn)}</p>
              </div>
              {F.lines.map((l, i) => (
                <div key={i} className="rounded-xl bg-life-bg/60 border border-life-border/30 p-2.5 space-y-2">
                  <div className="flex gap-2">
                    <input value={l.name} onChange={(e) => setLine(i, 'name', e.target.value)} placeholder={L(COST.nameId, COST.nameEn)} aria-label={`${L('Nama biaya', 'Cost name')} ${i + 1}`} className={inputCls} />
                    <button onClick={() => delLine(i)} className="p-2.5 rounded-xl bg-life-bg text-life-muted shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label={`${L('Hapus baris', 'Delete row')} ${i + 1}`}><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" inputMode="decimal" min="0" value={l.qty} onChange={(e) => setLine(i, 'qty', e.target.value)} placeholder={L(COST.qtyId, COST.qtyEn)} aria-label={`${L(COST.qtyId, COST.qtyEn)} ${i + 1}`} className={inputCls} />
                    <input type="number" inputMode="numeric" min="0" value={l.price} onChange={(e) => setLine(i, 'price', e.target.value)} placeholder={L(COST.priceId, COST.priceEn)} aria-label={`${L(COST.priceId, COST.priceEn)} ${i + 1}`} className={inputCls} />
                  </div>
                  <p className="text-[11px] text-life-muted text-right tabular-nums">{L('Subtotal', 'Subtotal')}: {rp(hppLineTotal(l))}</p>
                </div>
              ))}
              <Btn variant="secondary" size="sm" onClick={addLine}><Plus className="w-3.5 h-3.5" /> {L('Tambah baris', 'Add row')}</Btn>
            </div>

            <div className="rounded-2xl bg-life-accent/10 border border-life-accent/35 p-4">
              <SectionLabel>{L('Hasil perhitungan', 'Result')}</SectionLabel>
              <Row label={L('Total HPP', 'Total COGM')} value={rp(calc.total)} bold />
              <Row label={`${L('HPP per ', 'COGM per ')}${F.outputUnit || 'unit'}`} value={n(F.outputQty) > 0 ? rp(calc.perUnit) : '—'} bold tone="pos" />
              {n(F.outputQty) <= 0 && <p className="text-xs text-[#F29B87] mt-1">{L('Isi jumlah hasil produksi lebih dari 0 untuk mendapatkan HPP per unit.', 'Enter an output quantity above 0 to get cost per unit.')}</p>}
            </div>

            <div className="rounded-2xl border border-life-border/40 p-3 space-y-3">
              <p className="text-sm font-semibold text-life-text">{L('Saran harga jual', 'Suggested selling price')}</p>
              <TextField label={L('Margin (%)', 'Margin (%)')} type="number" inputMode="decimal" min="0" value={F.marginPct} onChange={(e) => set('marginPct', e.target.value)} />
              {marginInvalid ? (
                <p className="text-xs text-[#F29B87]">{L('Margin dihitung dari harga jual, jadi harus di bawah 100% (laba tidak bisa ≥ harga jual).', 'Margin is a share of the selling price, so it must be below 100%.')}</p>
              ) : (
                <>
                  <p className="text-[11px] text-life-muted">
                    {L(`Harga jual = HPP ÷ (1 − ${n(F.marginPct)}%). Laba ${n(F.marginPct)}% dari harga jual.`, `Price = cost ÷ (1 − ${n(F.marginPct)}%). Profit is ${n(F.marginPct)}% of price.`)}
                  </p>
                  <Row label={L('Harga jual disarankan', 'Suggested price')} value={price > 0 ? rp(price) : '—'} bold />
                  {price > 0 && (() => {
                    const u = unitProfit(price, calc.perUnit);
                    return (
                      <>
                        <Row label={L('Laba / unit', 'Profit / unit')} value={rp(u.profit)} tone="pos" />
                        <Row label={L('Margin', 'Margin')} value={`${u.marginPct.toFixed(1)}%`} />
                      </>
                    );
                  })()}
                  {linked && (
                    <>
                      <Row label={`${L('Harga jual saat ini', 'Current price')} (${linked.name})`} value={rp(linked.price)} />
                      {n(linked.price) > 0 && calc.perUnit > 0 && (() => {
                        const u = unitProfit(linked.price, calc.perUnit);
                        return <Row label={L('Laba / unit saat ini', 'Profit / unit now')} value={`${rp(u.profit)} (${u.marginPct.toFixed(1)}%)`} tone={u.profit >= 0 ? 'pos' : 'neg'} />;
                      })()}
                    </>
                  )}
                </>
              )}
            </div>

            <Btn className="w-full" disabled={!canSave} onClick={save}>{L('Simpan Perhitungan', 'Save Calculation')}</Btn>
            {F.id && <Btn variant="danger" className="w-full" onClick={() => remove(F)}><Trash2 className="w-4 h-4" /> {L('Hapus', 'Delete')}</Btn>}
          </>
        )}
      </Sheet>
    </div>
  );
}

// Baris tersimpan (angka) -> baris form (string) agar input terkontrol; minimal 1 baris.
function toForm(lines) {
  const out = (Array.isArray(lines) ? lines : []).map((l) => ({ name: l.name || '', qty: String(l.qty ?? 1), price: String(l.price ?? '') }));
  return out.length ? out : [blankLine()];
}

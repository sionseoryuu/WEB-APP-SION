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
  materials: [blankLine()], labor: [blankLine()], overhead: [blankLine()],
  marginMode: 'markup', marginPct: '30',
});

// Tiga komponen biaya. `qty` = jumlah/jam, `price` = harga satuan/tarif.
const SECTIONS = [
  { key: 'materials', short: 'BBB', id_: 'Biaya Bahan Baku', en: 'Direct Materials', hintId: 'Bahan yang menjadi bagian langsung produk (tepung, kain, kopi…).', hintEn: 'Materials that become part of the product.', nameId: 'mis. Tepung terigu', nameEn: 'e.g. Flour', qtyId: 'Jumlah', qtyEn: 'Quantity', priceId: 'Harga / satuan', priceEn: 'Unit price' },
  { key: 'labor', short: 'BTKL', id_: 'Biaya Tenaga Kerja Langsung', en: 'Direct Labor', hintId: 'Upah pekerja yang langsung mengerjakan produk.', hintEn: 'Wages of people who work directly on the product.', nameId: 'mis. Juru masak', nameEn: 'e.g. Cook', qtyId: 'Jam / hari', qtyEn: 'Hours / days', priceId: 'Upah / satuan', priceEn: 'Rate' },
  { key: 'overhead', short: 'BOP', id_: 'Biaya Overhead Pabrik', en: 'Factory Overhead', hintId: 'Biaya produksi tidak langsung: gas, listrik, kemasan, penyusutan alat, sewa tempat produksi. Untuk biaya tetap isi jumlah 1.', hintEn: 'Indirect production costs: gas, power, packaging, equipment depreciation, rent. For a fixed cost use quantity 1.', nameId: 'mis. Gas & listrik', nameEn: 'e.g. Gas & power', qtyId: 'Jumlah', qtyEn: 'Quantity', priceId: 'Biaya', priceEn: 'Cost' },
];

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
  const calc = useMemo(() => (F ? hppCalc({ materials: F.materials, labor: F.labor, overhead: F.overhead, outputQty: F.outputQty }) : null), [F]);
  const linked = F?.productId ? b.products.find((p) => p.id === F.productId) : null;
  const price = calc ? suggestPrice(calc.perUnit, F.marginPct, F.marginMode) : 0;
  const marginInvalid = F && F.marginMode === 'margin' && n(F.marginPct) >= 100;
  const canSave = !!F && F.name.trim() && calc.total > 0 && n(F.outputQty) > 0;

  const set = (k, v) => setForm({ ...F, [k]: v });
  const setLine = (key, i, k, v) => set(key, F[key].map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const addLine = (key) => set(key, [...F[key], blankLine()]);
  const delLine = (key, i) => set(key, F[key].length > 1 ? F[key].filter((_, j) => j !== i) : [blankLine()]);

  const openEdit = (r) =>
    setForm({
      id: r.id, name: r.name || '', productId: r.productId || '', outputQty: String(r.outputQty ?? 1), outputUnit: r.outputUnit || 'pcs',
      materials: toForm(r.materials), labor: toForm(r.labor), overhead: toForm(r.overhead),
      marginMode: r.marginMode || 'margin', marginPct: String(r.marginPct ?? 30),
    });

  const save = () => {
    if (!canSave) return;
    const rec = {
      id: F.id || newId('hpp'), name: F.name.trim(), productId: F.productId || '', outputQty: n(F.outputQty), outputUnit: F.outputUnit.trim() || 'pcs',
      materials: cleanLines(F.materials), labor: cleanLines(F.labor), overhead: cleanLines(F.overhead),
      marginMode: F.marginMode, marginPct: n(F.marginPct), date: todayYmd(),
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
        {L('HPP = Biaya Bahan Baku (BBB) + Biaya Tenaga Kerja Langsung (BTKL) + Biaya Overhead Pabrik (BOP).', 'COGM = Direct Materials + Direct Labor + Factory Overhead.')}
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
              <div className="flex h-2 rounded-full overflow-hidden bg-life-bg" role="img" aria-label={`BBB ${c.share.bbb.toFixed(0)}%, BTKL ${c.share.btkl.toFixed(0)}%, BOP ${c.share.bop.toFixed(0)}%`}>
                <span style={{ width: `${c.share.bbb}%` }} className="bg-life-accent" />
                <span style={{ width: `${c.share.btkl}%` }} className="bg-[#87B082]" />
                <span style={{ width: `${c.share.bop}%` }} className="bg-[#D9A441]" />
              </div>
              <p className="text-[11px] text-life-muted tabular-nums break-words">
                BBB {m(c.bbb)} · BTKL {m(c.btkl)} · BOP {m(c.bop)}
              </p>
              {p && (
                <Btn variant="secondary" size="sm" className="w-full" onClick={() => applyToProduct(r, c)}>
                  <Tag className="w-3.5 h-3.5" /> {L('Terapkan ke harga modal produk', 'Apply to product cost')}
                </Btn>
              )}
            </div>
          );
        })
      )}

      <Sheet open={!!F} onClose={() => setForm(null)} wide closeLabel={L('Tutup', 'Close')} title={F?.id ? L('Ubah Perhitungan HPP', 'Edit COGM') : L('Hitung HPP', 'Calculate COGM')} subtitle="BBB + BTKL + BOP">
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

            {SECTIONS.map((s) => {
              const sub = F[s.key].reduce((t, l) => t + hppLineTotal(l), 0);
              return (
                <div key={s.key} className="rounded-2xl border border-life-border/40 p-3 space-y-2.5">
                  <div>
                    <p className="text-sm font-semibold text-life-text"><span className="text-life-accent">{s.short}</span> · {L(s.id_, s.en)}</p>
                    <p className="text-[11px] text-life-muted mt-0.5">{L(s.hintId, s.hintEn)}</p>
                  </div>
                  {F[s.key].map((l, i) => (
                    <div key={i} className="rounded-xl bg-life-bg/60 border border-life-border/30 p-2.5 space-y-2">
                      <div className="flex gap-2">
                        <input value={l.name} onChange={(e) => setLine(s.key, i, 'name', e.target.value)} placeholder={L(s.nameId, s.nameEn)} aria-label={`${s.short} ${L('nama', 'name')} ${i + 1}`} className={inputCls} />
                        <button onClick={() => delLine(s.key, i)} className="p-2.5 rounded-xl bg-life-bg text-life-muted shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label={`${L('Hapus baris', 'Delete row')} ${i + 1}`}><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" inputMode="decimal" min="0" value={l.qty} onChange={(e) => setLine(s.key, i, 'qty', e.target.value)} placeholder={L(s.qtyId, s.qtyEn)} aria-label={`${s.short} ${L(s.qtyId, s.qtyEn)} ${i + 1}`} className={inputCls} />
                        <input type="number" inputMode="numeric" min="0" value={l.price} onChange={(e) => setLine(s.key, i, 'price', e.target.value)} placeholder={L(s.priceId, s.priceEn)} aria-label={`${s.short} ${L(s.priceId, s.priceEn)} ${i + 1}`} className={inputCls} />
                      </div>
                      <p className="text-[11px] text-life-muted text-right tabular-nums">{L('Subtotal', 'Subtotal')}: {rp(hppLineTotal(l))}</p>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-2">
                    <Btn variant="secondary" size="sm" onClick={() => addLine(s.key)}><Plus className="w-3.5 h-3.5" /> {L('Tambah baris', 'Add row')}</Btn>
                    <p className="text-sm font-semibold text-life-text tabular-nums">{s.short}: {rp(sub)}</p>
                  </div>
                </div>
              );
            })}

            <div className="rounded-2xl bg-life-accent/10 border border-life-accent/35 p-4">
              <SectionLabel>{L('Hasil perhitungan', 'Result')}</SectionLabel>
              <Row label={L('BBB (bahan baku)', 'Direct materials')} value={rp(calc.bbb)} />
              <Row label={L('BTKL (tenaga kerja langsung)', 'Direct labor')} value={rp(calc.btkl)} />
              <Row label={L('BOP (overhead pabrik)', 'Factory overhead')} value={rp(calc.bop)} />
              <Row label={L('Total HPP', 'Total COGM')} value={rp(calc.total)} bold />
              <Row label={`${L('HPP per ', 'COGM per ')}${F.outputUnit || 'unit'}`} value={n(F.outputQty) > 0 ? rp(calc.perUnit) : '—'} bold tone="pos" />
              {n(F.outputQty) <= 0 && <p className="text-xs text-[#F29B87] mt-1">{L('Isi jumlah hasil produksi lebih dari 0 untuk mendapatkan HPP per unit.', 'Enter an output quantity above 0 to get cost per unit.')}</p>}
            </div>

            <div className="rounded-2xl border border-life-border/40 p-3 space-y-3">
              <p className="text-sm font-semibold text-life-text">{L('Saran harga jual', 'Suggested selling price')}</p>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label={L('Dasar', 'Basis')} value={F.marginMode} onChange={(e) => set('marginMode', e.target.value)}>
                  <option value="markup">{L('Markup (% dari HPP)', 'Markup (% of cost)')}</option>
                  <option value="margin">{L('Margin (% dari harga jual)', 'Margin (% of price)')}</option>
                </SelectField>
                <TextField label="%" type="number" inputMode="decimal" min="0" value={F.marginPct} onChange={(e) => set('marginPct', e.target.value)} />
              </div>
              {marginInvalid ? (
                <p className="text-xs text-[#F29B87]">{L('Margin dihitung dari harga jual, jadi harus di bawah 100% (laba tidak bisa ≥ harga jual). Untuk untung lebih dari 100% dari modal, pilih Markup.', 'Margin is a share of the selling price, so it must be below 100%. To earn more than 100% over cost, choose Markup.')}</p>
              ) : (
                <>
                  <p className="text-[11px] text-life-muted">
                    {F.marginMode === 'markup'
                      ? L(`Markup: harga = HPP × (1 + ${n(F.marginPct)}%). Untung ${n(F.marginPct)}% dari HPP.`, `Markup: price = cost × (1 + ${n(F.marginPct)}%). Profit is ${n(F.marginPct)}% of cost.`)
                      : L(`Margin: harga = HPP ÷ (1 − ${n(F.marginPct)}%). Untung ${n(F.marginPct)}% dari harga jual.`, `Margin: price = cost ÷ (1 − ${n(F.marginPct)}%). Profit is ${n(F.marginPct)}% of price.`)}
                  </p>
                  <Row label={L('Harga jual disarankan', 'Suggested price')} value={price > 0 ? rp(price) : '—'} bold />
                  {price > 0 && (() => {
                    const u = unitProfit(price, calc.perUnit);
                    return (
                      <>
                        <Row label={L('Laba / unit', 'Profit / unit')} value={rp(u.profit)} tone="pos" />
                        <Row label={L('Markup · Margin', 'Markup · Margin')} value={`${u.markupPct.toFixed(1)}% · ${u.marginPct.toFixed(1)}%`} />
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

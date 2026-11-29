import { persistState, pickInitialData, freeDisposable, isQuotaError, storageUsage } from '../src/features/persist.js';
import { readWorkspaceScoped } from '../src/features/workspaceIsolation.js';
let ok = 0, bad = 0;
const t = (n, c) => { if (c) ok++; else { bad++; console.error('GAGAL:', n); } };

// Penyimpanan palsu dengan kuota (hitungan karakter kunci+nilai)
const makeStore = (limit) => {
  const m = new Map();
  const used = () => [...m].reduce((s, [k, v]) => s + k.length + v.length, 0);
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem(k, v) {
      v = String(v);
      const next = used() - (m.has(k) ? k.length + m.get(k).length : 0) + k.length + v.length;
      if (next > limit) { const e = new Error('The quota has been exceeded.'); e.name = 'QuotaExceededError'; throw e; }
      m.set(k, v);
    },
    removeItem: (k) => m.delete(k),
    _m: m,
  };
};
const user = { workspaceKey: 'ws_abc_x~w1', baseKey: 'ws_abc_x', wsId: 'w1' };
const big = (n) => ({ products: [{ id: 'p', pad: 'x'.repeat(n) }] });

// 1. Satu salinan penuh saja
{
  const s = makeStore(1e6);
  const r = persistState({ user, data: big(1000) }, s);
  const main = JSON.parse(s.getItem('lifeos:workspace:v1'));
  t('simpan ok', r.ok);
  t('kunci utama tanpa salinan data (hanya penunjuk)', main.data === null && main.user.workspaceKey === user.workspaceKey);
  t('salinan akun terbaca kembali', readWorkspaceScoped(user.workspaceKey, s)?.products?.[0]?.pad.length === 1000);
}
// 2. Hapus tersimpan & terbaca setelah "refresh"
{
  const s = makeStore(1e6);
  persistState({ user, data: { products: [{ id: 'a' }, { id: 'b' }] } }, s);
  persistState({ user, data: { products: [{ id: 'a' }] } }, s);
  const saved = JSON.parse(s.getItem('lifeos:workspace:v1'));
  const d = pickInitialData(saved, (k) => readWorkspaceScoped(k, s), () => ({ demo: true }));
  t('setelah hapus + refresh hanya 1 produk', d.products.length === 1 && !d.demo);
}
// 3. Kuota penuh oleh salinan pengaman -> dibebaskan & berhasil
{
  const s = makeStore(6000);
  s.setItem('lifeos:prerestore:ws_abc_x~w1', 'y'.repeat(3000));
  s.setItem('lifeos:predrive:ws_abc_x~w1', 'y'.repeat(2000));
  const r = persistState({ user, data: big(900) }, s);
  t('penuh -> salinan pengaman dibuang lalu simpan ok', r.ok && r.freed > 0);
  t('salinan pengaman hilang', !s._m.has('lifeos:prerestore:ws_abc_x~w1') && !s._m.has('lifeos:predrive:ws_abc_x~w1'));
}
// 4. Benar-benar penuh -> gagal dengan penjelasan
{
  const s = makeStore(500);
  s.setItem('lifeos:something', 'z'.repeat(300));
  const r = persistState({ user, data: big(2000) }, s);
  t('gagal dilaporkan sebagai kuota + rincian pemakaian', !r.ok && r.quota && r.usage.total > 0 && r.usage.top[0].key === 'lifeos:something');
}
// 5. Format lama (data di kunci utama) tetap dibaca; tanpa data -> cadangan
t('format lama dipakai', pickInitialData({ user, data: { old: 1 } }, () => ({ new: 1 }), () => ({})).old === 1);
t('tanpa user/data -> fallback', pickInitialData(null, () => null, () => ({ demo: 1 })).demo === 1);
t('isQuotaError', isQuotaError({ name: 'QuotaExceededError' }) && isQuotaError({ code: 22 }) && !isQuotaError(new Error('x')));
// 6. Tanpa workspaceKey: salinan di kunci utama
{
  const s = makeStore(1e6);
  persistState({ user: null, data: { a: 1 } }, s);
  t('tanpa user: data di kunci utama', JSON.parse(s.getItem('lifeos:workspace:v1')).data.a === 1);
}
// 7. Peningkatan dari format lama yang sudah penuh: salinan lama di kunci utama dikecilkan lalu simpan berhasil
{
  const s = makeStore(5200);
  const old = { products: [{ id: 'a', pad: 'q'.repeat(2000) }, { id: 'b' }] };
  s.setItem('lifeos:ws:ws_abc_x~w1', JSON.stringify(old));
  s.setItem('lifeos:wsmeta:ws_abc_x~w1', JSON.stringify({ v: 1, base: 'ws_abc_x', id: 'w1' }));
  s.setItem('lifeos:workspace:v1', JSON.stringify({ user, data: old }));
  s.setItem('lifeos:filler', 'f'.repeat(900));
  const after = { products: [{ id: 'a', pad: 'q'.repeat(2000) }] }; // hapus produk b
  const r = persistState({ user, data: after }, s);
  const saved = JSON.parse(s.getItem('lifeos:workspace:v1'));
  const d = pickInitialData(saved, (k) => readWorkspaceScoped(k, s), () => ({ demo: 1 }));
  t('upgrade dari format lama yang penuh: simpan ok', r.ok);
  t('hapus bertahan setelah refresh', d.products.length === 1);
}
// 8. Salinan akun belum ada + penuh: JANGAN kosongkan data kunci utama
{
  const s = makeStore(300);
  s.setItem('lifeos:workspace:v1', JSON.stringify({ user, data: { keep: 1 } }));
  const r = persistState({ user, data: big(2000) }, s);
  t('gagal total tidak menghapus data lama di kunci utama', !r.ok && JSON.parse(s.getItem('lifeos:workspace:v1')).data?.keep === 1);
}
// 9. Beralih akun saat penyimpanan data gagal: penunjuk akun aktif tetap diperbarui (tidak balik ke akun lama)
{
  const s = makeStore(2600);
  const biz = { workspaceKey: 'ws_abc_x', baseKey: 'ws_abc_x', wsId: 'main' };
  const per = { workspaceKey: 'ws_abc_x~w1', baseKey: 'ws_abc_x', wsId: 'w1' };
  s.setItem('lifeos:ws:ws_abc_x', JSON.stringify(big(300)));
  s.setItem('lifeos:wsmeta:ws_abc_x', JSON.stringify({ v: 1, base: 'ws_abc_x', id: 'main' }));
  s.setItem('lifeos:ws:ws_abc_x~w1', JSON.stringify(big(300)));
  s.setItem('lifeos:wsmeta:ws_abc_x~w1', JSON.stringify({ v: 1, base: 'ws_abc_x', id: 'w1' }));
  s.setItem('lifeos:workspace:v1', JSON.stringify({ user: biz, data: null }));
  s.setItem('lifeos:filler', 'f'.repeat(1600)); // ruang hampir habis
  const r = persistState({ user: per, data: big(1500) }, s); // data baru tak muat
  const saved = JSON.parse(s.getItem('lifeos:workspace:v1'));
  t('data gagal tersimpan dilaporkan', !r.ok);
  t('tetapi penunjuk akun aktif = Pribadi (bukan Bisnis)', saved.user.workspaceKey === per.workspaceKey);
  const d = pickInitialData(saved, (k) => readWorkspaceScoped(k, s), () => ({ demo: 1 }));
  t('refresh memuat salinan akun Pribadi, bukan Bisnis/demo', d.products?.[0] && !d.demo);
}
console.log(`${ok}/${ok + bad} pemeriksaan persist lulus`);
process.exit(bad ? 1 : 0);

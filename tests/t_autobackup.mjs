// Uji cadangan otomatis: konflik Drive tidak menimpa, overwrite eksplisit menimpa, jalur normal tetap jalan.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'autobk-'));
const read = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
fs.writeFileSync(path.join(dir, 'driveSync.js'), read('driveSync.js').replace('import.meta.env.VITE_GOOGLE_CLIENT_ID', 'undefined'));
fs.mkdirSync(path.join(dir, 'features'));
fs.writeFileSync(path.join(dir, 'features', 'autoBackup.js'), read('features/autoBackup.js'));

const store = { 'lifeos:drive_token': JSON.stringify({ value: 'tok', exp: Date.now() + 3600000 }), 'lifeos:drive_linked': '1' };
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
globalThis.sessionStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
globalThis.window = {};

const { net } = await import(path.join(dir, 'driveSync.js'));
const { runAutoBackup, saveAutoPrefs, loadAutoPrefs, DEFAULT_AUTO } = await import(path.join(dir, 'features', 'autoBackup.js'));
fs.rmSync(dir, { recursive: true, force: true });

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const jsonRes = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });
const mk = (files, calls) => async (url, init = {}) => {
  calls.push(init.method || 'GET');
  if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files });
  return jsonRes(200, { id: 'f1', modifiedTime: '2026-11-29T20:00:00.000Z' });
};
const reset = () => { Object.keys(store).forEach((k) => { if (k.startsWith('lifeos:drive_seen') || k === 'lifeos:autobackup:v1') delete store[k]; }); saveAutoPrefs({ ...DEFAULT_AUTO, enabled: true }); };

// 1. File sudah ada di Drive, perangkat belum pernah melihatnya -> konflik, TIDAK ada PATCH
{
  reset();
  const calls = [];
  net.fetch = mk([{ id: 'f1', modifiedTime: '2026-11-29T10:00:00.000Z' }], calls);
  const r = await runAutoBackup({ a: 1 }, { force: true });
  ok('status conflict + tidak menimpa', r.status === 'conflict' && !calls.includes('PATCH') && r.prefs.conflict === true && r.prefs.needsAuth === false);
  ok('konflik tersimpan di prefs', loadAutoPrefs().conflict === true);
}
// 2. Overwrite eksplisit -> menimpa dan membersihkan penanda konflik
{
  const calls = [];
  net.fetch = mk([{ id: 'f1', modifiedTime: '2026-11-29T10:00:00.000Z' }], calls);
  const r = await runAutoBackup({ a: 1 }, { force: true, overwrite: true });
  ok('overwrite -> done + PATCH + conflict=false', r.status === 'done' && calls.includes('PATCH') && r.prefs.conflict === false);
}
// 3. Setelah itu perangkat "melihat" waktu terbaru: cadangan berikutnya tidak konflik
{
  const calls = [];
  net.fetch = mk([{ id: 'f1', modifiedTime: '2026-11-29T20:00:00.000Z' }], calls);
  const r = await runAutoBackup({ a: 2 }, { force: true });
  ok('sesudah menulis sendiri tidak ada konflik palsu', r.status === 'done' && calls.includes('PATCH'));
}
// 4. Drive lebih baru dari yang diketahui (perangkat lain menulis) -> konflik
{
  const calls = [];
  net.fetch = mk([{ id: 'f1', modifiedTime: '2026-11-29T21:30:00.000Z' }], calls);
  const r = await runAutoBackup({ a: 3 }, { force: true });
  ok('perangkat lain menulis lebih baru -> conflict', r.status === 'conflict' && !calls.includes('PATCH'));
}
// 5. Drive kosong -> unggahan pertama berhasil (POST)
{
  reset();
  const calls = [];
  net.fetch = async (url, init = {}) => {
    const m = init.method || 'GET';
    calls.push(m);
    if (m === 'GET') return jsonRes(200, { files: url.includes('createdTime') ? [{ id: 'f1', createdTime: '2026-11-29T22:00:00.000Z' }] : [] });
    return jsonRes(200, { id: 'f1', modifiedTime: '2026-11-29T22:00:00.000Z' });
  };
  const r = await runAutoBackup({ a: 1 }, { force: true });
  ok('Drive kosong -> POST dan done', r.status === 'done' && calls.includes('POST'));
}
// 6. Galat jaringan tetap galat biasa, bukan konflik
{
  reset();
  net.sleep = () => Promise.resolve();
  net.fetch = async () => { throw new Error('boom'); };
  const r = await runAutoBackup({ a: 1 }, { force: true });
  ok('jaringan putus -> error (bukan conflict)', r.status === 'error' && r.prefs.conflict === false);
}

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

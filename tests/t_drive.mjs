// Uji driveSync dengan fetch palsu: konflik, retry, timeout/galat jaringan, validasi id ruang kerja.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// import.meta.env hanya ada di Vite: ganti saat dimuat di Node
const src = fs.readFileSync(new URL('../src/driveSync.js', import.meta.url), 'utf8').replace('import.meta.env.VITE_GOOGLE_CLIENT_ID', 'undefined');
const tmp = path.join(os.tmpdir(), `driveSync-test-${process.pid}.mjs`);
fs.writeFileSync(tmp, src);

// sessionStorage palsu berisi token valid supaya getToken() tidak membuka jendela Google.
const store = { 'lifeos:drive_token': JSON.stringify({ value: 'tok', exp: Date.now() + 3600000 }) };
globalThis.sessionStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
globalThis.window = {};

const { backupToDrive, loadCloud, net } = await import(tmp);
fs.unlinkSync(tmp);
net.sleep = () => Promise.resolve();

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const jsonRes = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });
const rejects = async (fn, re) => { try { await fn(); return false; } catch (e) { return re.test(String(e.message)); } };

// 1. Konflik: file Drive lebih baru dari yang diketahui perangkat -> batal, tidak ada PATCH
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    calls.push(`${init.method || 'GET'} ${url}`);
    if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files: [{ id: 'f1', modifiedTime: '2026-11-29T10:00:00.000Z', headRevisionId: 'r1' }] });
    return jsonRes(200, { modifiedTime: '2026-11-29T11:00:00.000Z' });
  };
  const r = await rejects(() => backupToDrive({ a: 1 }, { interactive: false, expectModified: '2026-11-29T09:00:00.000Z' }), /drive_conflict/);
  ok('cloud lebih baru -> drive_conflict', r);
  ok('tidak ada PATCH saat konflik', !calls.some((c) => c.startsWith('PATCH')));
}
// 2. Tidak konflik bila waktu sama (hasil tulis kita sendiri) atau expectModified kosong
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    calls.push(init.method || 'GET');
    if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files: [{ id: 'f1', modifiedTime: '2026-11-29T10:00:00.000Z' }] });
    return jsonRes(200, { modifiedTime: '2026-11-29T10:05:00.000Z', headRevisionId: 'r2' });
  };
  const t = await backupToDrive({ a: 1 }, { interactive: false, expectModified: '2026-11-29T10:00:00.000Z' });
  ok('waktu sama -> PATCH berjalan', calls.includes('PATCH') && t === '2026-11-29T10:05:00.000Z');
  calls.length = 0;
  await backupToDrive({ a: 1 }, { interactive: false });
  ok('tanpa expectModified perilaku lama (tetap PATCH)', calls.includes('PATCH'));
}
// 3. Retry 5xx pada GET lalu berhasil
{
  let n = 0;
  net.fetch = async (url) => {
    if (url.includes('/drive/v3/files?q=')) { n += 1; return n < 3 ? jsonRes(503, {}) : jsonRes(200, { files: [] }); }
    return jsonRes(200, {});
  };
  const r = await loadCloud(false);
  ok('GET diulang pada 503 lalu berhasil', r === null && n === 3);
}
// 4. 5xx terus -> galat drive_http_503 setelah 3 percobaan
{
  let n = 0;
  net.fetch = async () => { n += 1; return jsonRes(503, {}); };
  const r = await rejects(() => loadCloud(false), /drive_http_503/);
  ok('menyerah setelah 3 percobaan', r && n === 3);
}
// 5. POST (buat file baru) tidak diulang otomatis
{
  const posts = [];
  net.fetch = async (url, init = {}) => {
    if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files: [] });
    posts.push(init.method); return jsonRes(500, {});
  };
  const r = await rejects(() => backupToDrive({ a: 1 }, { interactive: false }), /drive_http_500/);
  ok('POST tidak diulang (cegah file ganda)', r && posts.length === 1);
}
// 6. Jaringan putus = galat jaringan, BUKAN galat izin
{
  net.fetch = async () => { throw new TypeError('Failed to fetch'); };
  const r = await rejects(() => loadCloud(false), /^drive_network$/);
  ok('jaringan putus -> drive_network', r);
  net.fetch = async () => { const e = new Error('x'); e.name = 'AbortError'; throw e; };
  ok('timeout -> drive_network_timeout (bukan drive_timeout)', await rejects(() => loadCloud(false), /^drive_network_timeout$/));
}
// 7. 401 menghapus token dan memberi drive_expired (tanpa retry)
{
  let n = 0;
  net.fetch = async () => { n += 1; return jsonRes(401, {}); };
  const r = await rejects(() => loadCloud(false), /drive_expired/);
  ok('401 -> drive_expired tanpa retry, token dihapus', r && n === 1 && !store['lifeos:drive_token']);
}
// 8. id ruang kerja berbahaya ditolak sebelum masuk kueri
{
  store['lifeos:drive_token'] = JSON.stringify({ value: 'tok', exp: Date.now() + 3600000 });
  let called = false;
  net.fetch = async () => { called = true; return jsonRes(200, { files: [] }); };
  const r = await rejects(() => loadCloud(false, "x' or name contains '"), /drive_bad_ws/);
  ok('id dengan tanda kutip ditolak, tanpa request', r && !called);
}

// 9. strict: file sudah ada tetapi perangkat belum pernah melihatnya -> konflik, tanpa PATCH
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    calls.push(init.method || 'GET');
    if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files: [{ id: 'f1', modifiedTime: '2026-11-29T10:00:00.000Z' }] });
    return jsonRes(200, { modifiedTime: '2026-11-29T10:05:00.000Z' });
  };
  const r = await rejects(() => backupToDrive({ a: 1 }, { interactive: false, strict: true }), /drive_conflict/);
  ok('strict + file ada + belum pernah melihat -> drive_conflict', r && !calls.includes('PATCH'));
}
// 10. force: lewati pemeriksaan konflik dan menimpa
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    calls.push(init.method || 'GET');
    if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files: [{ id: 'f1', modifiedTime: '2026-11-29T12:00:00.000Z' }] });
    return jsonRes(200, { modifiedTime: '2026-11-29T12:05:00.000Z' });
  };
  const t = await backupToDrive({ a: 1 }, { interactive: false, expectModified: '2026-11-29T09:00:00.000Z', strict: true, force: true });
  ok('force menimpa walau Drive lebih baru', calls.includes('PATCH') && t === '2026-11-29T12:05:00.000Z');
}
// 11. Dua unggahan bersamaan di satu tab diantrekan: hanya satu POST, yang kedua melihat file dan memakai PATCH
{
  const log = [];
  let created = false;
  net.fetch = async (url, init = {}) => {
    const m = init.method || 'GET';
    if (m === 'GET' && url.includes('/drive/v3/files?q=') && url.includes('fields=files(id,modifiedTime,headRevisionId)')) {
      await Promise.resolve();
      return jsonRes(200, { files: created ? [{ id: 'new1', modifiedTime: '2026-11-29T13:00:00.000Z' }] : [] });
    }
    if (m === 'GET') return jsonRes(200, { files: [{ id: 'new1', createdTime: '2026-11-29T13:00:00.000Z' }] });
    log.push(m);
    if (m === 'POST') { created = true; return jsonRes(200, { id: 'new1', modifiedTime: '2026-11-29T13:00:00.000Z' }); }
    return jsonRes(200, { modifiedTime: '2026-11-29T13:00:05.000Z' });
  };
  await Promise.all([backupToDrive({ n: 1 }, { interactive: false }), backupToDrive({ n: 2 }, { interactive: false })]);
  ok('unggahan bersamaan: 1 POST + 1 PATCH (tanpa file ganda)', log.filter((x) => x === 'POST').length === 1 && log.filter((x) => x === 'PATCH').length === 1);
}
// 12. Perangkat lain membuat file lebih dulu: salinan kita dihapus dan dilaporkan sebagai konflik
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    const m = init.method || 'GET';
    calls.push(`${m} ${url.split('?')[0].split('/files')[1] || ''}`);
    if (m === 'GET' && url.includes('fields=files(id,modifiedTime,headRevisionId)')) return jsonRes(200, { files: [] });
    if (m === 'GET') return jsonRes(200, { files: [{ id: 'mine', createdTime: '2026-11-29T14:00:02.000Z' }, { id: 'theirs', createdTime: '2026-11-29T14:00:01.000Z' }] });
    if (m === 'POST') return jsonRes(200, { id: 'mine', modifiedTime: '2026-11-29T14:00:02.000Z' });
    return jsonRes(200, {});
  };
  const r = await rejects(() => backupToDrive({ a: 1 }, { interactive: false, wsId: 'ab12' }), /drive_conflict/);
  ok('file ganda: salinan yang kalah dihapus + drive_conflict', r && calls.some((c) => c === 'DELETE /mine') && !calls.some((c) => c === 'DELETE /theirs'));
}
// 13. Perangkat kita yang membuat lebih dulu: dipertahankan, berhasil
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    const m = init.method || 'GET';
    calls.push(m);
    if (m === 'GET' && url.includes('fields=files(id,modifiedTime,headRevisionId)')) return jsonRes(200, { files: [] });
    if (m === 'GET') return jsonRes(200, { files: [{ id: 'theirs', createdTime: '2026-11-29T15:00:02.000Z' }, { id: 'mine', createdTime: '2026-11-29T15:00:01.000Z' }] });
    if (m === 'POST') return jsonRes(200, { id: 'mine', modifiedTime: '2026-11-29T15:00:01.000Z' });
    return jsonRes(200, {});
  };
  const t = await backupToDrive({ a: 1 }, { interactive: false, wsId: 'cd34' });
  ok('file ganda: yang lebih dulu dibuat dipertahankan (tanpa DELETE)', t === '2026-11-29T15:00:01.000Z' && !calls.includes('DELETE'));
}


// 14. Revision Drive berbeda -> konflik walau modifiedTime tidak lebih baru
{
  const calls = [];
  net.fetch = async (url, init = {}) => {
    calls.push(init.method || 'GET');
    if (url.includes('/drive/v3/files?q=')) return jsonRes(200, { files: [{ id: 'f1', modifiedTime: '2026-11-29T16:00:00.000Z', headRevisionId: 'remote-r2' }] });
    return jsonRes(200, { modifiedTime: '2026-11-29T16:00:00.000Z', headRevisionId: 'remote-r3' });
  };
  const r = await rejects(() => backupToDrive({ a: 1 }, { interactive: false, expectModified: '2026-11-29T16:00:00.000Z', expectRevision: 'local-r1' }), /drive_conflict/);
  ok('revision berbeda -> drive_conflict walau waktu sama', r && !calls.includes('PATCH'));
}

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

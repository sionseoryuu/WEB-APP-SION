// Masuk dengan Google + sinkron/backup ke Google Drive pengguna sendiri.
// Scope: drive.file (app hanya bisa melihat file yang ia buat sendiri) + profil dasar (nama, email).
// Kode galat bersifat netral bahasa (mis. 'drive_expired'); teks untuk pengguna diterjemahkan di UI.
const CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '1035980999137-v3rj893bonk7hpfn7358fpommjprn28g.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.file openid email profile';
const FILE_NAME = 'life-os-backup.json';
// Ruang kerja ganda: 'main' = life-os-backup.json, lainnya = life-os-backup-<id>.json
const MAIN = 'main';
const fileNameFor = (id) => {
  if (!id || id === MAIN) return FILE_NAME;
  // id ruang kerja ikut masuk ke kueri Drive: hanya huruf/angka yang diizinkan
  if (!/^[A-Za-z0-9]+$/.test(String(id))) throw new Error('drive_bad_ws');
  return `life-os-backup-${id}.json`;
};
// fileNameFor sudah menjamin nama hanya berisi huruf/angka/tanda hubung/titik, jadi aman dimasukkan ke kueri
const nameQuery = (wsId) => encodeURIComponent(`name='${fileNameFor(wsId)}' and trashed=false`);
const FILE_RE = /^life-os-backup(?:-([A-Za-z0-9]+))?\.json$/;
let activeWs = MAIN;
// Dipakai oleh fitur yang tidak membawa id sendiri (cadangan otomatis, tombol Cadangkan)
export const setActiveWs = (id) => {
  activeWs = id || MAIN;
};
const TOKEN_KEY = 'lifeos:drive_token';
// v19: token akses Drive tidak lagi dipersist ke localStorage. Session storage
// membatasi umur token ke sesi browser/tab dan mengurangi jejak kredensial yang
// tertinggal di penyimpanan aplikasi permanen. Token tetap memiliki expiry Google.
const tokenStore = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { sessionStorage.setItem(key, value); } catch { /* abaikan */ } },
  remove(key) { try { sessionStorage.removeItem(key); } catch { /* abaikan */ } },
};
// Waktu ubah cloud terakhir yang diketahui perangkat ini (dari unggah/unduh APA PUN, termasuk cadangan manual),
// dipakai untuk mendeteksi bahwa perangkat lain menulis lebih baru.
const SEEN_PREFIX = 'lifeos:drive_seen:';
export const getSeen = (wsId = activeWs) => {
  try {
    return localStorage.getItem(SEEN_PREFIX + (wsId || MAIN)) || '';
  } catch {
    return '';
  }
};
const setSeen = (wsId, t) => {
  try {
    if (t) localStorage.setItem(SEEN_PREFIX + (wsId || MAIN), t);
  } catch {
    /* abaikan */
  }
};
const LINKED_KEY = 'lifeos:drive_linked';

// Penanda bahwa pengguna pernah menautkan Drive di perangkat ini (dipakai cadangan otomatis)
export const isDriveLinked = () => {
  try {
    return localStorage.getItem(LINKED_KEY) === '1';
  } catch {
    return false;
  }
};

let gisPromise = null;
function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!gisPromise) {
    gisPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        gisPromise = null;
        reject(new Error('drive_gis_load'));
      };
      document.head.appendChild(s);
    });
  }
  return gisPromise;
}

function readToken() {
  try {
    const t = JSON.parse(tokenStore.get(TOKEN_KEY) || 'null');
    return t && t.exp > Date.now() + 30000 ? t.value : null;
  } catch {
    return null;
  }
}

// interactive=false: coba diam-diam (tanpa jendela) — gagal bila izin Google tidak berlaku lagi.
export async function getToken(interactive = true) {
  const cached = readToken();
  if (cached) return cached;
  await loadGis();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('drive_timeout')), interactive ? 120000 : 15000);
    const done = (fn) => (arg) => {
      clearTimeout(timer);
      fn(arg);
    };
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      callback: done((res) => {
        if (res.error) return reject(new Error(res.error_description || res.error));
        try {
          tokenStore.set(
            TOKEN_KEY,
            JSON.stringify({ value: res.access_token, exp: Date.now() + (res.expires_in || 3600) * 1000 })
          );
          localStorage.setItem(LINKED_KEY, '1');
        } catch {
          /* abaikan */
        }
        return resolve(res.access_token);
      }),
      error_callback: done((err) => reject(new Error(err?.type || 'drive_cancelled'))),
    });
    client.requestAccessToken({ prompt: interactive ? '' : 'none' });
  });
}

// Dapat diganti saat pengujian
export const net = {
  fetch: (...a) => fetch(...a),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  timeoutMs: 30000,
};
const RETRY_DELAYS = [600, 1800];
const IDEMPOTENT = new Set(['GET', 'PATCH', 'DELETE']);

async function api(token, url, init = {}) {
  const method = (init.method || 'GET').toUpperCase();
  const maxTry = IDEMPOTENT.has(method) ? RETRY_DELAYS.length + 1 : 1;
  for (let attempt = 0; attempt < maxTry; attempt += 1) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), net.timeoutMs) : null;
    let res;
    try {
      res = await net.fetch(url, { ...init, signal: ctrl?.signal, headers: { Authorization: `Bearer ${token}`, ...(init.headers || {}) } });
    } catch (e) {
      // Jaringan putus/lambat: ulangi untuk permintaan aman, lalu lapor sebagai galat jaringan (bukan galat izin)
      if (attempt + 1 < maxTry) {
        await net.sleep(RETRY_DELAYS[attempt]);
        continue;
      }
      throw new Error(e?.name === 'AbortError' ? 'drive_network_timeout' : 'drive_network');
    } finally {
      if (timer) clearTimeout(timer);
    }
    if (res.status === 401) {
      try {
        tokenStore.remove(TOKEN_KEY);
      } catch {
        /* abaikan */
      }
      throw new Error('drive_expired');
    }
    if ((res.status === 429 || res.status >= 500) && attempt + 1 < maxTry) {
      await net.sleep(RETRY_DELAYS[attempt]);
      continue;
    }
    if (!res.ok) throw new Error(`drive_http_${res.status}`);
    return res;
  }
  throw new Error('drive_network');
}

async function findFile(token, wsId = activeWs) {
  const q = nameQuery(wsId);
  const res = await api(token, `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,modifiedTime,headRevisionId)&orderBy=modifiedTime desc`);
  const json = await res.json();
  return json.files?.[0] || null;
}

// Token lama (sebelum ada scope profil) tidak cukup untuk membaca profil, jadi masuk selalu meminta token baru.
export async function signInWithGoogle() {
  try {
    tokenStore.remove(TOKEN_KEY);
  } catch {
    /* abaikan */
  }
  const token = await getToken(true);
  const res = await api(token, 'https://www.googleapis.com/oauth2/v3/userinfo');
  const p = await res.json();
  if (!p?.sub) throw new Error('drive_http_0');
  return { token, profile: { sub: p.sub, email: (p.email || '').toLowerCase(), name: p.name || (p.email || '').split('@')[0], picture: p.picture || '' } };
}

// Keluar: lupakan token di perangkat ini (data di Drive pengguna tidak disentuh)
export function forgetDriveToken() {
  try {
    tokenStore.remove(TOKEN_KEY);
    localStorage.removeItem(LINKED_KEY);
  } catch {
    /* abaikan */
  }
}

// Metadata file cloud tanpa mengunduh isinya: { id, modifiedTime } atau null
export async function peekCloud(interactive = false, wsId = activeWs) {
  const token = await getToken(interactive);
  return findFile(token, wsId);
}

// Unduh data cloud memakai token yang sudah ada (atau minta token bila perlu)
export async function loadCloud(interactive = false, wsId = activeWs) {
  const token = await getToken(interactive);
  const file = await findFile(token, wsId);
  if (!file) return null;
  const res = await api(token, `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`);
  const data = await res.json();
  setSeen(wsId, file.modifiedTime);
  return { data, modifiedTime: file.modifiedTime, revisionId: file.headRevisionId || '' };
}

// Antrean per ruang kerja: dua unggahan dalam satu tab tidak boleh berjalan bersamaan,
// kalau tidak keduanya bisa melihat "file belum ada" lalu sama-sama membuatnya (file ganda).
const queues = new Map();
function withLock(wsId, fn) {
  const key = wsId || MAIN;
  const prev = queues.get(key) || Promise.resolve();
  const run = prev.then(fn, fn);
  const tail = run.catch(() => {});
  queues.set(key, tail);
  tail.then(() => {
    if (queues.get(key) === tail) queues.delete(key);
  });
  return run;
}

// Setelah membuat file baru: bila ada salinan lain bernama sama (perangkat lain membuat di saat yang sama),
// yang dibuat lebih dulu (createdTime, lalu id) dipertahankan. Bila salinan kita yang kalah, kita hapus
// salinan kita sendiri dan melapor 'drive_conflict' agar pengguna memilih -- tidak ada data yang ditimpa diam-diam.
async function settleDuplicates(token, wsId, ownId) {
  if (!ownId) return false;
  let files = [];
  try {
    const res = await api(token, `https://www.googleapis.com/drive/v3/files?q=${nameQuery(wsId)}&fields=files(id,createdTime)`);
    files = (await res.json()).files || [];
  } catch (e) {
    if (/drive_expired/.test(String(e?.message))) throw e;
    return false; // pengecekan gagal: unggahan sendiri tetap sah
  }
  if (files.length < 2) return false;
  files.sort((a, b) => String(a.createdTime).localeCompare(String(b.createdTime)) || String(a.id).localeCompare(String(b.id)));
  if (files[0].id === ownId) return false;
  try {
    await api(token, `https://www.googleapis.com/drive/v3/files/${ownId}`, { method: 'DELETE' });
  } catch {
    /* gagal menghapus salinan sendiri: tetap laporkan konflik */
  }
  return true;
}

// expectModified: waktu ubah cloud yang terakhir diketahui perangkat ini. Bila file di Drive lebih baru
// (ditulis perangkat lain), unggahan dibatalkan dengan galat 'drive_conflict' agar tidak menimpa diam-diam.
// strict: file sudah ada di Drive padahal perangkat ini belum pernah melihatnya (expectModified kosong) juga dianggap konflik.
// force: pengguna sudah memilih menimpa Drive dengan versi perangkat ini -- lewati pemeriksaan konflik.
export function backupToDrive(data, { interactive = true, wsId = activeWs, expectModified = '', expectRevision = '', strict = false, force = false, returnMeta = false } = {}) {
  return withLock(wsId, async () => {
    const token = await getToken(interactive);
    const body = JSON.stringify(data);
    const existing = await findFile(token, wsId);
    if (existing) {
      if (!force) {
        if (expectRevision && existing.headRevisionId && existing.headRevisionId !== expectRevision) throw new Error('drive_conflict');
        if (!expectRevision && expectModified && new Date(existing.modifiedTime) > new Date(expectModified)) throw new Error('drive_conflict');
        if (!expectRevision && !expectModified && strict) throw new Error('drive_conflict');
      }
      const up = await api(token, `https://www.googleapis.com/upload/drive/v3/files/${existing.id}?uploadType=media&fields=modifiedTime`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body,
      }).then((r) => r.json().catch(() => ({})));
      const t = up.modifiedTime || new Date().toISOString();
      setSeen(wsId, t);
      return returnMeta ? { modifiedTime: t, revisionId: up.headRevisionId || '' } : t;
    }
    const boundary = 'lifeos' + Math.random().toString(36).slice(2);
    const meta = JSON.stringify({ name: fileNameFor(wsId), mimeType: 'application/json' });
    const multipart =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n` +
      `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
    const created = await api(token, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime,headRevisionId', {
      method: 'POST',
      headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
      body: multipart,
    }).then((r) => r.json().catch(() => ({})));
    if (await settleDuplicates(token, wsId, created.id)) throw new Error('drive_conflict');
    const t = created.modifiedTime || new Date().toISOString();
    setSeen(wsId, t);
    return returnMeta ? { modifiedTime: t, revisionId: created.headRevisionId || '' } : t;
  });
}

export async function restoreFromDrive(wsId = activeWs) {
  const token = await getToken(true);
  const file = await findFile(token, wsId);
  if (!file) return null;
  const res = await api(token, `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`);
  const data = await res.json();
  setSeen(wsId, file.modifiedTime);
  return { data, modifiedTime: file.modifiedTime, revisionId: file.headRevisionId || '' };
}

// Semua ruang kerja milik pengguna di Drive: [{ id, data, modifiedTime }]
// (scope drive.file hanya melihat file yang dibuat aplikasi ini, jadi aman dari file lain)
export async function listCloudWorkspaces(interactive = false) {
  const token = await getToken(interactive);
  const q = encodeURIComponent("trashed=false and mimeType='application/json'");
  const res = await api(token, `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=100&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc`);
  const files = (await res.json()).files || [];
  const seen = new Set();
  const picked = [];
  files.forEach((f) => {
    const m = FILE_RE.exec(f.name || '');
    if (!m) return;
    const id = m[1] || MAIN;
    if (seen.has(id)) return; // salinan ganda: ambil yang terbaru (daftar sudah urut)
    seen.add(id);
    picked.push({ id, fileId: f.id, modifiedTime: f.modifiedTime });
  });
  const out = [];
  for (const f of picked.slice(0, 12)) {
    try {
      const r = await api(token, `https://www.googleapis.com/drive/v3/files/${f.fileId}?alt=media`);
      const data = await r.json();
      if (data?.profile) out.push({ id: f.id, data, modifiedTime: f.modifiedTime });
    } catch (e) {
      if (/drive_expired/.test(String(e?.message))) throw e;
      /* satu file rusak tidak menghentikan yang lain */
    }
  }
  return out;
}

// Hapus file Drive satu akun (semua salinan bernama sama). Scope drive.file cukup: file dibuat oleh aplikasi ini.
export async function deleteCloudWorkspace(wsId, interactive = true) {
  const token = await getToken(interactive);
  const q = nameQuery(wsId);
  const res = await api(token, `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`);
  const files = (await res.json()).files || [];
  for (const f of files) {
    await api(token, `https://www.googleapis.com/drive/v3/files/${f.id}`, { method: 'DELETE' });
  }
  return files.length;
}

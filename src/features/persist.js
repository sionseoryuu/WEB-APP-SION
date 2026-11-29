// Penyimpanan lokal yang tahan penuh. Murni (storage disuntik) agar bisa diuji di Node.
// Sebelumnya setiap perubahan menulis DUA salinan penuh (kunci utama + kunci akun) ditambah salinan pengaman
// (prerestore/predrive). Saat kuota browser penuh, simpan gagal diam-diam: hapus/ubah tidak tersimpan dan
// data lama muncul lagi setelah refresh. Kini: satu salinan penuh per akun; kunci utama hanya penunjuk pengguna.
import { STORAGE_KEY } from './storage.js';
import { writeWorkspaceScoped, readWorkspaceScoped } from './workspaceIsolation.js';

const DISPOSABLE_PREFIXES = ['lifeos:prerestore:', 'lifeos:predrive:'];

export const isQuotaError = (e) =>
  !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014 || /quota/i.test(String(e.message || '')));

export function storageUsage(storage = globalThis.localStorage) {
  const items = [];
  try {
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      items.push({ key: k, size: (k.length + String(storage.getItem(k) || '').length) });
    }
  } catch { /* abaikan */ }
  items.sort((a, b) => b.size - a.size);
  return { total: items.reduce((s, x) => s + x.size, 0), top: items.slice(0, 3) };
}

// Salinan pengaman (bisa dibuat ulang kapan pun) dibuang bila kuota penuh. Mengembalikan jumlah karakter yang dibebaskan.
export function freeDisposable(storage = globalThis.localStorage) {
  let freed = 0;
  try {
    const keys = [];
    for (let i = 0; i < storage.length; i += 1) keys.push(storage.key(i));
    keys.filter((k) => DISPOSABLE_PREFIXES.some((p) => k.startsWith(p))).forEach((k) => {
      freed += k.length + String(storage.getItem(k) || '').length;
      storage.removeItem(k);
    });
  } catch { /* abaikan */ }
  return freed;
}

export function persistState({ user, data }, storage = globalThis.localStorage) {
  const ws = user?.workspaceKey;
  const MAIN = (withData) => JSON.stringify({ user, data: withData ? data : null });

  // Tanpa akun terpilih (belum masuk): satu-satunya salinan ada di kunci utama.
  if (!ws) {
    let err;
    try { storage.setItem(STORAGE_KEY, MAIN(true)); return { ok: true }; } catch (e) { err = e; }
    if (isQuotaError(err) && freeDisposable(storage) > 0) {
      try { storage.setItem(STORAGE_KEY, MAIN(true)); return { ok: true }; } catch (e) { err = e; }
    }
    return { ok: false, error: err, quota: isQuotaError(err), usage: storageUsage(storage) };
  }

  const writeData = () => writeWorkspaceScoped(ws, data, storage); // satu-satunya salinan penuh
  const hasScoped = () => !!readWorkspaceScoped(ws, storage);
  let error;
  let freed = 0;
  try { writeData(); } catch (e) { error = e; }
  if (error && isQuotaError(error)) {
    // Data lama (sebelum pembaruan ini) masih menyimpan salinan penuh di kunci utama: kecilkan dulu menjadi penunjuk,
    // tetapi hanya bila salinan akun sudah ada (kalau tidak, data akan hilang saat refresh).
    if (hasScoped()) { try { storage.setItem(STORAGE_KEY, MAIN(false)); } catch { /* lanjut */ } }
    try { writeData(); error = null; } catch (e) { error = e; }
    if (error) {
      freed = freeDisposable(storage);
      if (freed > 0) { try { writeData(); error = null; } catch (e) { error = e; } }
    }
  }

  // Penunjuk "akun mana yang aktif" SELALU ditulis, walau data gagal tersimpan. Kalau tidak, setelah beralih
  // Pribadi <-> Bisnis lalu refresh, aplikasi kembali ke akun yang lama. Kecil, jadi hampir selalu muat.
  let pointerOk = false;
  try {
    // Data tak tertulis & salinan akun belum ada: simpan salinan penuh di kunci utama sebagai cadangan terakhir.
    storage.setItem(STORAGE_KEY, MAIN(!!error && !hasScoped()));
    pointerOk = true;
  } catch (e) { if (!error) error = e; }

  if (!error) return freed ? { ok: true, freed } : { ok: true };
  return { ok: false, error, quota: isQuotaError(error), usage: storageUsage(storage), pointerOk };
}

// Data awal saat aplikasi dibuka: format lama menyimpan data di kunci utama; format baru di kunci akun.
export function pickInitialData(saved, readScoped, fallback) {
  if (saved?.data) return saved.data;
  const ws = saved?.user?.workspaceKey;
  const scoped = ws ? readScoped(ws) : null;
  return scoped || fallback();
}

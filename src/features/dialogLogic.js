// Logika murni perilaku dialog (tanpa React/DOM) agar bisa diuji di Node.

export const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Focus trap: dari daftar elemen fokus + elemen aktif, kembalikan
//  -2 = tak ada elemen fokus (cegah Tab, fokus ke wadah)
//  -1 = biarkan browser berpindah fokus seperti biasa
//  >=0 = indeks elemen yang harus difokuskan (membungkus di ujung)
export function wrapFocus(items, active, shift) {
  if (!items.length) return -2;
  const i = items.indexOf(active);
  if (shift) return i <= 0 ? items.length - 1 : -1;
  return i === -1 || i === items.length - 1 ? 0 : -1;
}

// Tumpukan dialog terbuka: hanya yang paling atas yang menangani Escape/Tab.
export function createStack() {
  const s = [];
  return {
    push: (id) => { if (!s.includes(id)) s.push(id); },
    remove: (id) => { const i = s.indexOf(id); if (i >= 0) s.splice(i, 1); },
    isTop: (id) => s.length > 0 && s[s.length - 1] === id,
    size: () => s.length,
  };
}

// Kunci scroll dengan penghitung: aman untuk dialog bertumpuk.
export function createScrollLock() {
  let n = 0;
  let prev = '';
  return {
    lock(body) { if (n++ === 0) { prev = body.style.overflow; body.style.overflow = 'hidden'; } },
    unlock(body) { if (n > 0 && --n === 0) { body.style.overflow = prev; prev = ''; } },
    count: () => n,
  };
}

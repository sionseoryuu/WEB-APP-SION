// LIFE OS persistence and local credential helpers.
// Kept separate from the UI shell so storage/security changes remain localized.
export const STORAGE_KEY = 'lifeos:workspace:v1';
// Persistensi lokal (offline-first)
export function loadSavedWorkspace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Akun lokal (per perangkat): data tiap akun disimpan terpisah agar tidak saling menimpa
export const acctStoreKey = (k) => `lifeos:acct:${k}`;
export const wsStoreKey = (k) => `lifeos:ws:${k}`;
export function readStoredJson(k) {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null');
  } catch {
    return null;
  }
}

export function deriveWorkspaceKey(email) {
  const normalized = String(email || 'guest').trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash << 5) - hash + normalized.charCodeAt(i);
    hash |= 0;
  }
  return `ws_${Math.abs(hash).toString(36)}_${normalized.replace(/[^a-z0-9]/g, '_')}`;
}

// Local-only password verifier. PBKDF2 slows offline guessing; this is NOT
// server authentication or a security boundary (the app and data remain client-side).
function legacyPasswordHash(raw) {
  let h = 2166136261;
  const str = String(raw || '');
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

const PASSWORD_KDF_ITERATIONS = 310000;
const toBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64 = (value) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

 export async function hashPasswordClient(raw) {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new Error('secure_password_storage_unavailable');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(String(raw)), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PASSWORD_KDF_ITERATIONS, hash: 'SHA-256' },
    material, 256
  );
  return `pbkdf2-sha256$${PASSWORD_KDF_ITERATIONS}$${toBase64(salt)}$${toBase64(bits)}`;
}

 export async function verifyPasswordClient(raw, encoded) {
  if (!encoded) return false;
  if (!String(encoded).startsWith('pbkdf2-sha256$')) {
    return legacyPasswordHash(raw) === encoded;
  }
  if (!globalThis.crypto?.subtle) return false;
  try {
    const [, iterationsText, saltText, expectedText] = String(encoded).split('$');
    const iterations = Number(iterationsText);
    if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000) return false;
    const material = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(String(raw)), 'PBKDF2', false, ['deriveBits']
    );
    const actual = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: fromBase64(saltText), iterations, hash: 'SHA-256' },
      material, 256
    );
    const a = new Uint8Array(actual);
    const b = fromBase64(expectedText);
    return a.length === b.length && a.every((value, index) => value === b[index]);
  } catch {
    return false;
  }
}

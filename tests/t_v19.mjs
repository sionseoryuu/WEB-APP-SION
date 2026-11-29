import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const read = (p) => fs.readFileSync(`${root}/${p}`, 'utf8');
const index = read('index.html');
const drive = read('src/driveSync.js');
const sec = read('src/features/SecuritySettings.jsx');
const checks = [
  ['CSP metadata exists', index.includes('Content-Security-Policy') && index.includes("script-src 'self' https://accounts.google.com")],
  ['CSP blocks object embedding', index.includes("object-src 'none'")],
  ['referrer policy exists', index.includes('strict-origin-when-cross-origin')],
  ['permissions policy exists', index.includes('permissions-policy')],
  ['Drive token uses sessionStorage', drive.includes('sessionStorage') && drive.includes('tokenStore.get(TOKEN_KEY)')],
  ['Drive token is not persisted with localStorage', !drive.includes("localStorage.getItem(TOKEN_KEY)") && !drive.includes("localStorage.setItem(TOKEN_KEY") && !drive.includes("localStorage.removeItem(TOKEN_KEY)")],
  ['security UI documents session protection', sec.includes('Perlindungan sesi Drive') && sec.includes('Token akses Google hanya dipertahankan selama sesi browser/tab')],
];
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) process.exitCode = 1; }
console.log(`${checks.filter(([,ok])=>ok).length}/${checks.length} v19 checks passed`);

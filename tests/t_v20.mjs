import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const read = (p) => fs.readFileSync(`${root}/${p}`, 'utf8');
const headers = read('public/_headers');
const vercel = read('vercel.json');
const privacy = read('src/features/privacyText.js');
const security = read('docs/SECURITY_REPORT.md');
const checks = [
  ['static-host security headers file exists', headers.includes('Content-Security-Policy') && headers.includes('X-Content-Type-Options: nosniff')],
  ['static CSP denies object and framing', headers.includes("object-src 'none'") && headers.includes("frame-ancestors 'none'")],
  ['Vercel security headers config exists', vercel.includes('Content-Security-Policy') && vercel.includes('Referrer-Policy')],
  ['Vercel permissions policy is restricted', vercel.includes('geolocation=()') && vercel.includes('microphone=()')],
  ['COOP keeps OAuth popup compatibility', headers.includes('same-origin-allow-popups') && vercel.includes('same-origin-allow-popups')],
  ['privacy copy matches session-scoped Drive token', privacy.includes('tidak disimpan permanen di localStorage') && privacy.includes('not persisted in localStorage')],
  ['security report documents deployment headers', security.includes('response header configuration') && security.includes('Static-host')],
];
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) process.exitCode = 1; }
console.log(`${checks.filter(([,ok])=>ok).length}/${checks.length} v20 checks passed`);

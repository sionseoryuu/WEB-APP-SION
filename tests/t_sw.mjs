// Regresi service worker: hanya aset statis yang masuk cache; permintaan dinamis tidak.
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };

function load() {
  const puts = [];
  let fetchHandler = null;
  const cache = { put: (k, v) => { puts.push(typeof k === 'string' ? k : k.url); return Promise.resolve(); }, addAll: () => Promise.resolve() };
  const sandbox = {
    URL,
    self: {
      location: { origin: 'https://app.test' },
      addEventListener: (type, fn) => { if (type === 'fetch') fetchHandler = fn; },
      skipWaiting: () => {}, clients: { claim: () => {} },
    },
    caches: { open: () => Promise.resolve(cache), match: () => Promise.resolve(undefined), keys: () => Promise.resolve([]), delete: () => Promise.resolve() },
    fetch: () => Promise.resolve({ ok: true, clone() { return this; } }),
  };
  vm.runInNewContext(src, sandbox);
  return { puts, fire: (req) => {
    let responded = false;
    fetchHandler({ request: req, respondWith: (p) => { responded = true; return p.then?.(() => {}); } });
    return responded;
  } };
}
const req = (o) => ({ method: 'GET', mode: 'cors', destination: '', url: 'https://app.test/x', ...o });
const tick = () => new Promise((r) => setTimeout(r, 20));

{
  const { puts, fire } = load();
  const handled = fire(req({ destination: '', url: 'https://app.test/api/data.json' }));
  await tick();
  ok('GET dinamis (destination kosong) tidak ditangani/di-cache', !handled && puts.length === 0);
}
{
  const { puts, fire } = load();
  const handled = fire(req({ destination: 'script', url: 'https://app.test/assets/app.js' }));
  await tick();
  ok('aset statis (script) di-cache', handled && puts.includes('https://app.test/assets/app.js'));
}
{
  const { fire } = load();
  const a = fire(req({ method: 'POST', destination: 'script' }));
  const b = fire(req({ destination: 'script', url: 'https://other.test/a.js' }));
  ok('non-GET dan lintas-origin diabaikan', !a && !b);
}
console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

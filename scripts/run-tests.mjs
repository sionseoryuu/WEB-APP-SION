// Menjalankan semua uji di tests/*.mjs berurutan dan meringkasnya (mudah dibaca di log CI/HP).
// Pakai: npm test   |   node scripts/run-tests.mjs t_drive   (hanya yang namanya cocok)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const filter = process.argv[2] || '';
const dir = new URL('../tests/', import.meta.url);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs') && f.includes(filter)).sort();
let failed = 0;
const rows = [];
for (const f of files) {
  const r = spawnSync(process.execPath, [new URL(f, dir).pathname], { encoding: 'utf8' });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n');
  const last = out[out.length - 1] || '';
  const bad = r.status !== 0 || /[1-9]\d* gagal/.test(last) || /GAGAL/.test(out.join('\n'));
  if (bad) {
    failed += 1;
    console.log(`\n--- ${f} GAGAL ---\n${out.slice(-25).join('\n')}\n`);
  }
  rows.push(`${bad ? '✗' : '✓'} ${f.padEnd(20)} ${last}`);
}
console.log(rows.join('\n'));
console.log(`\n${files.length - failed}/${files.length} suite lulus`);
process.exit(failed || !files.length ? 1 : 0);

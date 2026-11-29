import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const css = read('src/index.css');
const app = read('src/App.jsx');
const home = read('src/ewallet/HomeView.jsx');
let ok = 0;
const check = (cond, msg) => { assert.ok(cond, msg); ok += 1; };

// CSS
check(/:where\(\.life-page\)/.test(css), '.life-page harus berspesifisitas 0 agar max-w-* halaman tidak tertimpa');
check(/\.life-home-grid\s*\{/.test(css) && /\.life-half/.test(css), 'grid Beranda desktop');
check(/\.life-header-icon\s*\{\s*min-width:\s*44px/.test(css), 'tombol ikon header 44px di mobile');

// Shell
check((app.match(/min-h-dvh/g) || []).length >= 2, 'shell memakai min-h-dvh');
check(/hidden md:block fixed top-20/.test(app) && /hidden md:block fixed bottom-10/.test(app), 'orb blur disembunyikan di mobile');
check(/hidden sm:inline-flex items-center justify-center p-2 sm:p-2\.5/.test(app), 'ikon sekunder header disembunyikan di mobile');
check(/variant="secondary" className="hidden sm:inline-flex"/.test(app), 'tombol Scan disembunyikan di mobile (ada di Menu)');
check(/lg:max-w-\[140px\] xl:max-w-\[200px\]/.test(app), 'chip workspace menyempit di lg');

// Beranda
check(/life-home-grid/.test(home) && /lg:max-w-5xl/.test(home), 'Beranda dua kolom di desktop');
check((home.match(/life-half/g) || []).length >= 2, 'grafik & kategori berdampingan');
check(/min-\[380px\]:grid-cols-4/.test(home) && /life-icon-button/.test(home), 'aturan v16 tetap');

// Akses fitur yang disembunyikan di header mobile tetap ada di tempat lain
const parts = read('src/ewallet/parts.jsx');
check(/actions\.briefing/.test(parts) && /actions\.scan/.test(parts) && /actions\.search/.test(parts), 'Briefing/Scan/Cari tetap ada di Menu');
check(/onUpdateProfile\(\{ language/.test(read('src/ewallet/ProfileView.jsx')), 'ganti bahasa tetap ada di Profil');

// Tidak ada ekspor ganda di domain bisnis (penyebab impor ambigu pada bizLogic.js)
const dir = new URL('../src/business/domain/', import.meta.url);
const seen = new Map();
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const src = fs.readFileSync(new URL(f, dir), 'utf8');
  for (const m of src.matchAll(/^[ \t]*export\s+(?:async\s+)?(?:const|let|function|class)\s+([A-Za-z0-9_$]+)/gm)) {
    if (seen.has(m[1])) assert.fail(`ekspor ganda "${m[1]}" di ${seen.get(m[1])} dan ${f}`);
    seen.set(m[1], f);
  }
}
check(seen.has('rp'), 'rp tetap diekspor tepat satu kali');
// Tidak ada `case` ganda di renderModule (peringatan esbuild/Vite; klausa kedua tidak pernah jalan)
const rm = app.slice(app.indexOf('const renderModule'));
const labels = [...rm.slice(0, rm.indexOf('default:')).matchAll(/^\s{6}case '([a-z_0-9]+)':/gm)].map((m) => m[1]);
check(labels.length > 10 && new Set(labels).size === labels.length, 'case ganda di renderModule: ' + labels.filter((x, i) => labels.indexOf(x) !== i).join(','));
// Setiap impor bernama dari modul relatif harus benar-benar diekspor (Vite/Rollup gagal bila tidak).
import path from 'node:path';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const srcFiles = walk(new URL('../src/', import.meta.url).pathname).filter((f) => /\.(js|jsx)$/.test(f));
const exportsOf = (file, seenFiles = new Set()) => {
  if (seenFiles.has(file) || !fs.existsSync(file)) return new Set();
  seenFiles.add(file);
  const src = fs.readFileSync(file, 'utf8');
  const out = new Set();
  for (const m of src.matchAll(/^[ \t]*export\s+(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z0-9_$]+)/gm)) out.add(m[1]);
  for (const m of src.matchAll(/^[ \t]*export\s*\{([^}]*)\}/gm)) for (const part of m[1].split(',')) { const n = part.trim().split(/\s+as\s+/).pop(); if (n) out.add(n); }
  if (/^[ \t]*export\s+default\b/m.test(src)) out.add('default');
  for (const m of src.matchAll(/^[ \t]*export\s*\*\s*from\s*['"](\.[^'"]+)['"]/gm)) for (const n of exportsOf(path.resolve(path.dirname(file), m[1]), seenFiles)) out.add(n);
  return out;
};
const missing = [];
for (const f of srcFiles) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"]/g)) {
    const target = path.resolve(path.dirname(f), m[2]);
    if (!/\.(js|jsx)$/.test(target)) continue;
    const have = exportsOf(target);
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/)[0];
      if (name && !have.has(name)) missing.push(`${path.relative(process.cwd(), f)} -> ${m[2]}: ${name}`);
    }
  }
}
check(missing.length === 0, 'impor bernama tanpa ekspor:\n  ' + missing.join('\n  '));
// v31.1: header Mode Bisnis (screenshot HP: teks status tertimpa chip workspace)
const biz = read('src/business/BusinessView.jsx');
const chip = read('src/features/WorkspaceSwitcher.jsx');
check(/flex items-center gap-1 mt-0\.5 text-xs min-w-0/.test(biz) && /<span className="truncate">/.test(biz), 'teks status sinkron dipotong (truncate) di dalam flex, bukan meluap');
check(/labelClassName="hidden sm:inline"/.test(biz) && /labelClassName = ''/.test(chip), 'chip workspace ringkas (ikon saja) di mobile');
check(/aria-label=\{`\$\{lang === 'id' \? 'Beralih akun' : 'Switch account'\}: \$\{name\}`\}/.test(chip), 'nama akun tetap ada untuk pembaca layar');
check(/scrollIntoView/.test(biz) && /tabsRef/.test(biz), 'tab bisnis aktif digulirkan ke tampilan');
check(/-mt-0\.5 text-life-accent tracking-wide/.test(read('src/ewallet/parts.jsx')), 'label MENU sejajar dengan label tab lain');
// Penjaga regresi: inline-flex + truncate pada elemen yang sama tidak memotong teks (display inline-flex membuat teks meluap)
const bad = [];
for (const f of srcFiles) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)) {
    const c = m[1] || m[2] || '';
    if (/(^|\s)inline-flex(\s|$)/.test(c) && /(^|\s)truncate(\s|$)/.test(c)) bad.push(path.relative(process.cwd(), f) + ': ' + c.slice(0, 60));
  }
}
check(bad.length === 0, 'inline-flex + truncate pada elemen yang sama:\n  ' + bad.join('\n  '));
console.log(`${ok}/${ok} pemeriksaan v31 lulus`);

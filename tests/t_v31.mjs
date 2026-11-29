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
  for (const m of src.matchAll(/^export\s+(?:async\s+)?(?:const|let|function|class)\s+([A-Za-z0-9_$]+)/gm)) {
    if (seen.has(m[1])) assert.fail(`ekspor ganda "${m[1]}" di ${seen.get(m[1])} dan ${f}`);
    seen.set(m[1], f);
  }
}
check(seen.has('rp'), 'rp tetap diekspor tepat satu kali');
console.log(`${ok}/${ok} pemeriksaan v31 lulus`);

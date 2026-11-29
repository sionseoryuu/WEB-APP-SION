// Aksesibilitas yang bisa diperiksa tanpa browser: kontras WCAG AA semua tema (termasuk tema kustom acak),
// teks terlalu kecil/transparan, tombol ikon tanpa label, landmark, meta dasar. BUKAN pengganti Lighthouse (lihat CI).
import fs from 'node:fs';
import { PRESETS, deriveColors, DEFAULT_THEME } from '../src/theme.js';
const rd = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const walk = (d) => fs.readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };

const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)]; const [h, l] = x > y ? [x, y] : [y, x]; return (h + 0.05) / (l + 0.05); };
const AA = 4.5;
const themeOk = (c) => cr(c.text, c.bg) >= AA && [c.bg, c.surface, c.surface2].every((g) => cr(c.muted, g) >= AA) && [c.bg, c.surface].every((g) => cr(c.accent, g) >= AA);

// 1. Tema bawaan
PRESETS.forEach((p) => ok(`tema "${p.id}" lolos AA (teks, redup, aksen)`, themeOk(deriveColors(p))));
// 2. Tema bawaan cokelat tidak berubah warnanya
{
  const c = deriveColors(DEFAULT_THEME);
  ok('tema cokelat bawaan tidak berubah', c.accent.join() === '182,139,97' && c.muted.join() === '169,155,144');
}
// 3. Tema kustom acak (deterministik). Teks dipilih hitam/putih yang paling kontras dengan latar.
// Syarat penuh berlaku bila teks sendiri terbaca di semua permukaan (bg, kartu, kartu2): itu batas yang mungkin dicapai.
// Bila tidak (latar tengah-tengah), redup/aksen minimal harus sama dengan warna teks (kontras terbaik yang tersedia).
{
  let s = 1234567;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  let n = 0, reachable = 0, badFull = 0, badFallback = 0;
  for (let i = 0; i < 400; i += 1) {
    const bgc = [0, 1, 2].map(() => Math.floor(rnd() * 256));
    const textc = cr([255, 255, 255], bgc) >= cr([0, 0, 0], bgc) ? [255, 255, 255] : [0, 0, 0];
    const accentc = [0, 1, 2].map(() => Math.floor(rnd() * 256));
    const c = deriveColors({ bg: hex(...bgc), text: hex(...textc), accent: hex(...accentc) });
    n += 1;
    const full = [c.bg, c.surface, c.surface2].every((g) => cr(c.text, g) >= AA);
    if (full) {
      reachable += 1;
      if (!themeOk(c)) badFull += 1;
    } else if (c.muted.join() !== c.text.join() && ![c.bg, c.surface, c.surface2].every((g) => cr(c.muted, g) >= AA)) {
      badFallback += 1;
    }
  }
  ok(`tema kustom acak: ${reachable}/${n} yang bisa dicapai semuanya lolos AA`, reachable > 150 && badFull === 0);
  ok('tema kustom acak: yang tak bisa dicapai jatuh ke warna teks (kontras terbaik)', badFallback === 0);
}

// 4. Kode sumber
const jsx = walk('src').filter((f) => f.endsWith('.jsx'));
const all = jsx.map((f) => [f, rd(f)]);
ok('tidak ada teks 9px/10px', all.every(([, t]) => !/text-\[(?:9|10)px\]/.test(t)));
ok('tidak ada teks redup transparan (text-life-muted/NN)', all.every(([, t]) => !/text-life-muted\/\d/.test(t)));
const unlabeled = [];
all.forEach(([f, t]) => {
  for (const m of t.matchAll(/<button\b([^>]*?)>([\s\S]*?)<\/button>/g)) {
    if (/aria-label|title=/.test(m[1])) continue;
    const b = m[2].replace(/<[A-Z][A-Za-z0-9]*\b[^>]*\/>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim();
    if (!b) unlabeled.push(`${f}:${t.slice(0, m.index).split('\n').length}`);
  }
});
ok(`tombol hanya-ikon semua berlabel${unlabeled.length ? ' — ' + unlabeled.slice(0, 5).join(', ') : ''}`, unlabeled.length === 0);
ok('Onboarding punya landmark <main>', /<main\b/.test(rd('src/features/Onboarding.jsx')));
ok('nav utama berlabel (BottomNav + sidebar)', /<nav\s+aria-label/.test(rd('src/ewallet/parts.jsx')) && /<nav aria-label=/.test(rd('src/App.jsx')));

// 5. HTML dasar
const html = rd('index.html');
ok('index.html: lang, viewport (tanpa kunci zoom), title, description', /<html lang="id"/.test(html) && /width=device-width/.test(html) && !/user-scalable=no|maximum-scale/.test(html) && /<title>.+<\/title>/.test(html) && /name="description" content="[^"]{50,}/.test(html));
ok('fokus terlihat & reduced-motion ada di CSS', /:focus-visible/.test(rd('src/index.css')) && /prefers-reduced-motion/.test(rd('src/index.css')));

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

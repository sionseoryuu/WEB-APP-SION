// Ringkas hasil Lighthouse CI (skor 0-100) untuk GitHub Actions "Summary" — mudah dibaca dari HP.
import fs from 'node:fs';
const f = '.lighthouseci/manifest.json';
if (!fs.existsSync(f)) {
  console.log('## Lighthouse\n\nTidak ada hasil (langkah sebelumnya gagal sebelum mengukur).');
  process.exit(0);
}
const runs = JSON.parse(fs.readFileSync(f, 'utf8'));
const rep = runs.find((r) => r.isRepresentativeRun) || runs[0];
const s = rep.summary || {};
const pct = (v) => (typeof v === 'number' ? Math.round(v * 100) : '–');
const mark = (v) => (typeof v === 'number' && v >= 0.9 ? '✅' : '⚠️');
console.log('## Lighthouse (layar masuk, emulasi mobile, run representatif dari ' + runs.length + ' run)\n');
console.log('| Kategori | Skor | Target 90 |\n|---|---|---|');
[['accessibility', 'Aksesibilitas'], ['best-practices', 'Best practices'], ['seo', 'SEO'], ['performance', 'Performa']].forEach(([k, n]) => console.log(`| ${n} | ${pct(s[k])} | ${mark(s[k])} |`));
console.log('\nSkor ini hanya untuk halaman awal (Onboarding), bukan seluruh aplikasi. Laporan lengkap ada di artifact `lighthouse-report`.');

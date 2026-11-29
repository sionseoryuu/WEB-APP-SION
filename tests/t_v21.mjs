// v21: memastikan QA browser/accessibility benar-benar terpasang dan CI akan menjalankannya.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const pkg = JSON.parse(read('package.json'));

ok('Playwright terdaftar sebagai devDependency', !!pkg.devDependencies?.['@playwright/test']);
ok('axe Playwright terdaftar sebagai devDependency', !!pkg.devDependencies?.['@axe-core/playwright']);
ok('script test:e2e tersedia', pkg.scripts?.['test:e2e'] === 'playwright test');
ok('playwright config memakai Chromium + mobile Chrome', /chromium/.test(read('playwright.config.js')) && /Pixel 5/.test(read('playwright.config.js')));
ok('E2E memeriksa title/root shell', /toHaveTitle/.test(read('tests/e2e/smoke.spec.js')) && /#root/.test(read('tests/e2e/smoke.spec.js')));
ok('E2E menjalankan axe', /AxeBuilder/.test(read('tests/e2e/smoke.spec.js')) && /critical|serious/.test(read('tests/e2e/smoke.spec.js')));
ok('E2E memeriksa horizontal overflow mobile', /scrollWidth/.test(read('tests/e2e/smoke.spec.js')));
ok('CI memiliki browser QA job', /playwright install[^\n]*chromium/.test(read('.github/workflows/ci.yml')) && /npm run test:e2e/.test(read('.github/workflows/ci.yml')));
ok('QA report mendokumentasikan status browser test', fs.existsSync(path.join(root, 'docs/QA_V21.md')));
console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

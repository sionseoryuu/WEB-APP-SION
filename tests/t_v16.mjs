import fs from 'node:fs';
import assert from 'node:assert/strict';

const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const home = fs.readFileSync(new URL('../src/ewallet/HomeView.jsx', import.meta.url), 'utf8');

assert.match(css, /\.life-skeleton\s*\{/);
assert.match(css, /\.life-save-status\s*\{/);
assert.match(css, /prefers-reduced-motion/);
assert.match(css, /min-height:\s*44px/);
assert.match(app, /const \[saveState, setSaveState\] = useState\('saved'\)/);
assert.match(app, /aria-live="polite"/);
assert.match(app, /data-state=\{saveState\}/);
assert.match(home, /life-icon-button/);
assert.match(home, /min-\[380px\]:grid-cols-4/);
console.log('v16 visual polish checks: 9 lulus, 0 gagal');

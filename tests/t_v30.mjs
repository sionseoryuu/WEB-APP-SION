import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/driveSync.js', import.meta.url), 'utf8');
assert.match(src, /expectRevision/);
assert.match(src, /headRevisionId/);
assert.match(src, /returnMeta/);
console.log('3/3 pemeriksaan v30 lulus');

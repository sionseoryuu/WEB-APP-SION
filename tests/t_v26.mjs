// v26: data-layer extraction + persistence boundary regression checks.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const app = read('src/App.jsx');
const model = read('src/features/dataModel.js');
const storage = read('src/features/storage.js');

ok('data model module exists', fs.existsSync(path.join(root, 'src/features/dataModel.js')));
ok('storage module exists', fs.existsSync(path.join(root, 'src/features/storage.js')));
ok('App imports data model boundary', /from ['"]\.\/features\/dataModel\.js['"]/.test(app));
ok('App imports storage boundary', /from ['"]\.\/features\/storage\.js['"]/.test(app));
ok('App no longer owns createInitialState', !/const createInitialState\s*=/.test(app));
ok('App no longer owns createEmptyState', !/const createEmptyState\s*=/.test(app));
ok('App no longer owns workspace storage helpers', !/function loadSavedWorkspace\s*\(/.test(app) && !/function readStoredJson\s*\(/.test(app));
ok('data model owns workspace setup', /createWorkspaceFromSetup/.test(model) && /withBizCategories/.test(model));
ok('storage owns PBKDF2 verifier', /PBKDF2/.test(storage) && /verifyPasswordClient/.test(storage));
ok('no raw localStorage helper duplication in App', (app.match(/localStorage\.getItem/g) || []).length < 5);
console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

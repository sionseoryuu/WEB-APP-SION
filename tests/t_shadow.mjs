// Pelindung regresi: di App.jsx, `askConfirm` lokal (title, message, onConfirm) menimpa impor dialog.jsx.
// Pemanggilan berbentuk objek `askConfirm({...})` akan salah sasaran. Dialog berbasis Promise harus lewat `askDialog`.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };

ok('ada askConfirm lokal di LifeOsWorkspace', /\n {2}const askConfirm = useCallback\(/.test(src));
ok('impor dialog.jsx memakai alias askDialog', /import \{ askPassphrase, askConfirm as askDialog \} from '\.\/features\/dialog\.jsx'/.test(src));
const objectForm = [...src.matchAll(/askConfirm\(\s*\{/g)].length;
ok('tidak ada askConfirm({...}) berbentuk objek di App.jsx', objectForm === 0);
ok('askDialog dipakai (restore + konflik Drive)', [...src.matchAll(/await askDialog\(\{/g)].length >= 4);

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

// Uji logika murni perilaku dialog: focus trap, tumpukan dialog, kunci scroll.
import { wrapFocus, createStack, createScrollLock, FOCUSABLE } from '../src/features/dialogLogic.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };
const [a, b, c, outside] = ['a', 'b', 'c', 'x'];

ok('Tab di elemen terakhir membungkus ke pertama', wrapFocus([a, b, c], c, false) === 0);
ok('Shift+Tab di elemen pertama membungkus ke terakhir', wrapFocus([a, b, c], a, true) === 2);
ok('Tab di tengah dibiarkan browser', wrapFocus([a, b, c], b, false) === -1);
ok('Shift+Tab di tengah dibiarkan browser', wrapFocus([a, b, c], b, true) === -1);
ok('fokus di luar dialog: Tab -> pertama, Shift+Tab -> terakhir', wrapFocus([a, b, c], outside, false) === 0 && wrapFocus([a, b, c], outside, true) === 2);
ok('tanpa elemen fokus: Tab dicegah', wrapFocus([], outside, false) === -2);
ok('satu elemen: Tab dan Shift+Tab tetap di elemen itu', wrapFocus([a], a, false) === 0 && wrapFocus([a], a, true) === 0);

const st = createStack();
st.push('sheet'); st.push('confirm');
ok('hanya dialog teratas yang aktif', st.isTop('confirm') && !st.isTop('sheet'));
st.remove('confirm');
ok('setelah teratas ditutup, yang di bawah aktif lagi', st.isTop('sheet') && st.size() === 1);
st.push('sheet');
ok('push ganda tidak menduplikasi', st.size() === 1);
st.remove('tidak-ada');
ok('remove id tak dikenal aman', st.size() === 1);

const body = { style: { overflow: 'auto' } };
const lk = createScrollLock();
lk.lock(body); lk.lock(body);
ok('scroll terkunci saat ada dialog', body.style.overflow === 'hidden' && lk.count() === 2);
lk.unlock(body);
ok('dialog bertumpuk: masih terkunci setelah satu ditutup', body.style.overflow === 'hidden');
lk.unlock(body);
ok('nilai overflow semula dipulihkan', body.style.overflow === 'auto' && lk.count() === 0);
lk.unlock(body);
ok('unlock berlebih tidak merusak', body.style.overflow === 'auto' && lk.count() === 0);
ok('selector fokus mengecualikan tabindex=-1 dan disabled', FOCUSABLE.includes('[tabindex]:not([tabindex="-1"])') && FOCUSABLE.includes('button:not([disabled])'));

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

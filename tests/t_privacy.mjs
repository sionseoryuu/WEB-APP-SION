// Kebijakan privasi: klaim penting harus ada DAN cocok dengan kode; PRIVACY.md tidak boleh basi; teks Onboarding tidak boleh melebih-lebihkan.
import fs from 'node:fs';
import { PRIVACY, privacyToMarkdown } from '../src/features/privacyText.js';
const rd = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'OK  ' : 'GAGAL'} ${name}`); };

ok('id & en punya jumlah bagian sama', PRIVACY.id.sections.length === PRIVACY.en.sections.length);
ok('judul bagian id/en berpasangan (tiap bagian punya paragraf)', PRIVACY.id.sections.every((s, i) => s.p.length === PRIVACY.en.sections[i].p.length));
const all = JSON.stringify(PRIVACY);
['drive.file', 'localStorage', 'AES-256-GCM', 'Anthropic', 'Cloudflare', 'CDN', 'PBKDF2'].forEach((k) => ok(`menyebut ${k}`, all.includes(k)));

// Klaim vs kode
const drive = rd('src/driveSync.js');
ok('kode: scope Drive = drive.file', /auth\/drive\.file/.test(drive) && !/auth\/drive[ '"]/.test(drive.replace('auth/drive.file', '')));
ok('kode: token Drive disimpan di sessionStorage', /tokenStore\.set\(\s*TOKEN_KEY/.test(drive) && /sessionStorage/.test(drive) && !/localStorage\.setItem\(\s*TOKEN_KEY/.test(drive));
ok('kode: cadangan Drive tanpa enkripsi (JSON.stringify langsung)', /const body = JSON\.stringify\(data\)/.test(drive) && !/vaultCrypto|encrypt/.test(drive));
const vault = rd('src/features/vaultCrypto.js');
ok('kode: ekspor memakai AES-GCM + PBKDF2', /AES-GCM/.test(vault) && /PBKDF2/.test(vault));
const ai = rd('src/ewallet/receiptAi.js');
ok('kode: AI struk opsional (mati tanpa VITE_AI_API)', /if \(!API\) return null/.test(ai));
const net = ['src', 'index.html'].map((p) => p).join(' ');
const walk = (d) => fs.readdirSync(new URL(`../${d}`, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const srcFiles = walk('src').filter((f) => /\.(js|jsx)$/.test(f) && !f.endsWith('privacyText.js'));
const hits = srcFiles.filter((f) => /firebase|gtag\(|sentry|mixpanel|posthog|googletagmanager|sendBeacon/i.test(rd(f)));
ok('kode: tidak ada pelacak/analitik/Firebase', hits.length === 0);

// Dokumen & UI
ok('PRIVACY.md tidak basi (sama dengan keluaran generator)', rd('PRIVACY.md') === `${privacyToMarkdown('id')}\n---\n\n${privacyToMarkdown('en')}`);
const onb = rd('src/features/Onboarding.jsx');
ok('Onboarding tidak lagi menjanjikan "terenkripsi"', !/aman & terenkripsi/.test(onb) && !/encrypted connection/.test(onb));
ok('Onboarding menautkan kebijakan lengkap', /PrivacyPolicy/.test(onb) && /priv_read/.test(onb));
ok('Profil punya halaman kebijakan privasi', /page === 'privacy'/.test(rd('src/ewallet/ProfileView.jsx')));

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);

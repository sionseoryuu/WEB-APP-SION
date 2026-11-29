// Membuat PRIVACY.md dari src/features/privacyText.js (satu sumber dengan UI). Jalankan: node scripts/gen-privacy.mjs
import fs from 'node:fs';
import { privacyToMarkdown } from '../src/features/privacyText.js';
const md = `${privacyToMarkdown('id')}\n---\n\n${privacyToMarkdown('en')}`;
fs.writeFileSync(new URL('../PRIVACY.md', import.meta.url), md);
console.log('PRIVACY.md ditulis');

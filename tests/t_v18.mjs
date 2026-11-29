import fs from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const read = (p) => fs.readFileSync(`${root}/${p}`, 'utf8');
const recovery = read('src/features/RecoverySettings.jsx');
const guide = read('src/features/MigrationGuide.jsx');
const app = read('src/App.jsx');
const checks = [
  ['migration guide exists', guide.includes('Move to a new phone') || guide.includes('Pindah ke HP baru')],
  ['encrypted JSON migration guidance', guide.includes('backup JSON terenkripsi') && guide.includes('encrypted JSON backup')],
  ['recovery uses unified confirm dialog', recovery.includes("import { askConfirm } from './dialog.jsx'") && !recovery.includes('window.confirm')],
  ['recovery opens migration guide', recovery.includes('MigrationGuide') && recovery.includes('setMigrationOpen(true)')],
  ['migration guide can open export', recovery.includes('onOpenExport') && app.includes('onOpenExport={() => setExportOpen(true)}')],
  ['old-device safety copies explicitly remain local', guide.includes('hanya ada di perangkat lama') || guide.includes('exist only on this phone')],
];
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) process.exitCode = 1; }
console.log(`${checks.filter(([,ok])=>ok).length}/${checks.length} v18 checks passed`);

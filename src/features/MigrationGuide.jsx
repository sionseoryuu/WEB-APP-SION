import React from 'react';
import { ArrowRight, CheckCircle2, Download, Smartphone, ShieldCheck, Upload } from 'lucide-react';
import { Card, Btn, PageHeader, useTr } from './ui.jsx';

export default function MigrationGuide({ lang, onBack, onOpenExport }) {
  const tr = useTr(lang);
  const steps = lang === 'id'
    ? [
        { icon: Download, title: 'Di HP lama', text: 'Buka Ekspor JSON dan pilih backup terenkripsi. Simpan file dan passphrase di tempat yang aman.' },
        { icon: ShieldCheck, title: 'Pindahkan file', text: 'Kirim file backup ke HP baru melalui penyimpanan pribadi atau metode transfer file yang kamu percaya.' },
        { icon: Upload, title: 'Di HP baru', text: 'Impor file JSON terenkripsi dari menu impor, lalu masukkan passphrase yang sama. Jangan hapus data HP lama sebelum verifikasi.' },
        { icon: CheckCircle2, title: 'Verifikasi', text: 'Periksa saldo, transaksi, tugas, target, dan modul bisnis sebelum menjadikan HP baru sebagai perangkat utama.' },
      ]
    : [
        { icon: Download, title: 'On the old phone', text: 'Open JSON Export and choose an encrypted backup. Keep the file and passphrase somewhere safe.' },
        { icon: ShieldCheck, title: 'Move the file', text: 'Transfer the backup to the new phone using storage or a file-transfer method you trust.' },
        { icon: Upload, title: 'On the new phone', text: 'Import the encrypted JSON backup and enter the same passphrase. Do not erase the old phone before verification.' },
        { icon: CheckCircle2, title: 'Verify', text: 'Check balances, transactions, tasks, goals, and business modules before making the new phone primary.' },
      ];

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <PageHeader
        title={lang === 'id' ? 'Pindah HP' : 'Move to a new phone'}
        subtitle={lang === 'id' ? 'Jalur portabel untuk memindahkan data LIFE OS tanpa mengandalkan salinan keselamatan lokal.' : 'A portable path for moving LIFE OS data without relying on local safety copies.'}
        onBack={onBack}
        backLabel={tr('back')}
      />

      <Card className="p-4 border-life-accent/30 bg-life-accent/[0.06]">
        <div className="flex gap-3">
          <Smartphone className="w-5 h-5 text-life-accent shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-life-text">{lang === 'id' ? 'Gunakan backup JSON terenkripsi' : 'Use an encrypted JSON backup'}</p>
            <p className="text-xs text-life-soft leading-relaxed">{lang === 'id' ? 'Salinan pra-restore dan pra-Drive hanya berada di HP ini. Keduanya bukan mekanisme migrasi perangkat.' : 'Pre-restore and pre-Drive copies exist only on this phone. They are not a device-migration mechanism.'}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <Card key={title} className="p-4">
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-life-surface2 text-life-accent flex items-center justify-center shrink-0 font-semibold text-xs">{i + 1}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><Icon className="w-4 h-4 text-life-accent" /><p className="text-sm font-semibold text-life-text">{title}</p></div>
                <p className="text-xs text-life-muted leading-relaxed mt-1.5">{text}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Btn onClick={onOpenExport}><Download className="w-4 h-4" /> {lang === 'id' ? 'Buka Ekspor JSON' : 'Open JSON Export'}</Btn>
        <Btn variant="secondary" onClick={onBack}>{tr('back')}</Btn>
      </div>

      <p className="text-[11px] text-life-muted px-1">{lang === 'id' ? 'Penting: passphrase tidak disimpan oleh LIFE OS. Kehilangan passphrase berarti backup terenkripsi tidak dapat dibuka.' : 'Important: LIFE OS does not store the passphrase. Losing it means the encrypted backup cannot be opened.'}</p>
    </div>
  );
}

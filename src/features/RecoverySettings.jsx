import React, { useMemo, useState } from 'react';
import { ArchiveRestore, CloudDownload, History, ShieldCheck, Trash2, Smartphone } from 'lucide-react';
import { Card, Btn, PageHeader, useTr } from './ui.jsx';
import { isValidBackup } from './restoreGuard.js';
import MigrationGuide from './MigrationGuide.jsx';
import { askConfirm } from './dialog.jsx';

const keyFor = (kind, workspaceKey) => `lifeos:${kind}:${workspaceKey || 'local'}`;

function readCopy(kind, workspaceKey) {
  try {
    const raw = localStorage.getItem(keyFor(kind, workspaceKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.data && isValidBackup(parsed.data) ? parsed : null;
  } catch {
    return null;
  }
}

export default function RecoverySettings({ lang, workspaceKey, currentData, onRestore, onBack, onOpenExport }) {
  const tr = useTr(lang);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [migrationOpen, setMigrationOpen] = useState(false);
  const copies = useMemo(() => ({
    prerestore: readCopy('prerestore', workspaceKey),
    predrive: readCopy('predrive', workspaceKey),
  }), [workspaceKey, notice]);

  const describe = (copy) => {
    if (!copy?.at) return tr('recovery_no_date');
    try {
      return new Date(copy.at).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
    } catch {
      return copy.at;
    }
  };

  const restore = async (kind, copy) => {
    if (!copy?.data || busy) return;
    const title = lang === 'id' ? 'Pulihkan salinan keselamatan?' : 'Restore safety copy?';
    const message = lang === 'id'
      ? 'Data saat ini akan diganti oleh salinan ini. Salinan keselamatan saat ini tidak akan dihapus sebelum pemulihan berhasil.'
      : 'Current data will be replaced by this copy. The existing safety copy will not be deleted before a successful restore.';
    if (!(await askConfirm({ title, message, danger: true, okLabel: lang === 'id' ? 'Pulihkan' : 'Restore' }))) return;
    setBusy(true);
    try {
      await onRestore(copy.data, kind);
      setNotice(lang === 'id' ? 'Pemulihan berhasil.' : 'Recovery completed.');
    } catch (e) {
      setNotice(e?.message || (lang === 'id' ? 'Pemulihan gagal.' : 'Recovery failed.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = (kind) => {
    const label = kind === 'prerestore' ? tr('recovery_prerestore') : tr('recovery_predrive');
    askConfirm({ title: lang === 'id' ? `Hapus ${label}?` : `Delete ${label}?`, message: lang === 'id' ? 'Salinan ini tidak dapat dikembalikan setelah dihapus.' : 'This copy cannot be recovered after deletion.', danger: true, okLabel: lang === 'id' ? 'Hapus' : 'Delete' }).then((ok) => { if (!ok) return; try { localStorage.removeItem(keyFor(kind, workspaceKey)); setNotice(lang === 'id' ? 'Salinan dihapus.' : 'Copy deleted.'); } catch { setNotice(lang === 'id' ? 'Salinan tidak dapat dihapus.' : 'Could not delete copy.'); } });
    return;
    /* */
  };

  const block = (kind, copy, Icon, title, description) => (
    <Card className="p-4 space-y-3">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-2xl bg-life-accent/12 text-life-accent flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-life-text">{title}</p>
          <p className="text-[11px] text-life-muted mt-1">{description}</p>
          {copy ? (
            <p className="text-[11px] text-life-soft mt-2 flex items-center gap-1.5"><History className="w-3.5 h-3.5" /> {describe(copy)}</p>
          ) : (
            <p className="text-[11px] text-life-muted mt-2">{tr('recovery_none')}</p>
          )}
        </div>
      </div>
      {copy && (
        <div className="grid grid-cols-2 gap-2">
          <Btn size="sm" onClick={() => restore(kind, copy)} disabled={busy}><ArchiveRestore className="w-4 h-4" /> {tr('recovery_restore')}</Btn>
          <Btn size="sm" variant="ghost" onClick={() => remove(kind)} disabled={busy}><Trash2 className="w-4 h-4" /> {tr('recovery_delete')}</Btn>
        </div>
      )}
    </Card>
  );

  if (migrationOpen) return <MigrationGuide lang={lang} onBack={() => setMigrationOpen(false)} onOpenExport={() => { setMigrationOpen(false); onOpenExport?.(); }} />;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <PageHeader title={tr('recovery_title')} subtitle={tr('recovery_subtitle')} onBack={onBack} backLabel={tr('back')} />
      {notice && <p className="text-xs text-life-accent px-1" role="status">{notice}</p>}
      <Card className="p-4 border-life-accent/30 bg-life-accent/[0.06]">
        <div className="flex gap-3">
          <ShieldCheck className="w-5 h-5 text-life-accent shrink-0 mt-0.5" />
          <p className="text-xs text-life-soft leading-relaxed">{tr('recovery_note')}</p>
        </div>
      </Card>
      {block('prerestore', copies.prerestore, ArchiveRestore, tr('recovery_prerestore'), tr('recovery_prerestore_desc'))}
      {block('predrive', copies.predrive, CloudDownload, tr('recovery_predrive'), tr('recovery_predrive_desc'))}
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <Smartphone className="w-5 h-5 text-life-accent" />
          <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-life-text">{lang === 'id' ? 'Pindah ke HP baru' : 'Move to a new phone'}</p><p className="text-[11px] text-life-muted mt-1">{lang === 'id' ? 'Ikuti langkah migrasi menggunakan backup JSON terenkripsi.' : 'Follow the migration steps using an encrypted JSON backup.'}</p></div>
          <Btn size="sm" variant="secondary" onClick={() => setMigrationOpen(true)}>{lang === 'id' ? 'Panduan' : 'Guide'}</Btn>
        </div>
      </Card>
      <p className="text-[11px] text-life-muted px-1">{tr('recovery_hp_hint')}</p>
    </div>
  );
}

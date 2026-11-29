import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Btn } from './ui.jsx';
import { useDialogBehavior } from './useDialogBehavior.js';

// Pengganti window.prompt / window.confirm berbasis Promise.
// Pakai: `await askPassphrase({...})` -> string | null (batal), `await askConfirm({...})` -> boolean.
// askConfirm dengan `altLabel` menambah tombol ketiga dan mengembalikan 'alt' bila itu yang dipilih (true = OK, false = batal).
// <DialogHost /> harus dirender sekali (di main.jsx).

let current = null; // { kind, opts, resolve }
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn(current));

const open = (kind, opts) =>
  new Promise((resolve) => {
    // Bila ada dialog lain yang masih terbuka, anggap dibatalkan
    if (current) current.resolve(current.kind === 'confirm' ? false : null);
    current = { kind, opts: opts || {}, resolve };
    emit();
  });

const close = (value) => {
  const c = current;
  current = null;
  emit();
  if (c) c.resolve(value);
};

export const askPassphrase = (opts) => open('passphrase', opts);
export const askConfirm = (opts) => open('confirm', opts);

export function DialogHost() {
  const [state, setState] = useState(current);
  useEffect(() => {
    listeners.add(setState);
    return () => listeners.delete(setState);
  }, []);
  if (!state) return null;
  return createPortal(<DialogBody key={state.opts.title + state.kind} state={state} />, document.body);
}

function DialogBody({ state }) {
  const { kind, opts } = state;
  const [value, setValue] = useState('');
  const [again, setAgain] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const inputRef = useRef(null);
  const formRef = useRef(null);

  const rootRef = useRef(null);
  useDialogBehavior({ open: true, onClose: () => close(kind === 'confirm' ? false : null), ref: rootRef });
  useEffect(() => {
    // Fokus awal: kolom passphrase, atau tombol OK untuk konfirmasi
    (kind === 'passphrase' ? inputRef.current : formRef.current?.querySelector('button[type=submit]'))?.focus();
  }, [kind]);

  const submit = () => {
    if (kind === 'confirm') return close(true);
    const minLen = opts.minLen || 0;
    if (!value) {
      if (opts.allowEmpty) return close('');
      setErr(opts.emptyMsg || 'Wajib diisi');
      return;
    }
    if (minLen && value.length < minLen) {
      setErr(opts.shortMsg || `Minimal ${minLen} karakter`);
      return;
    }
    if (opts.confirmField && value !== again) {
      setErr(opts.mismatchMsg || 'Passphrase tidak sama');
      return;
    }
    close(value);
  };

  const cancel = () => close(kind === 'confirm' ? false : null);
  const fieldCls =
    'w-full rounded-xl bg-life-bg/90 border border-life-border/55 px-3.5 py-2.5 text-sm text-life-text placeholder-life-muted/50 focus:outline-none focus:border-life-accent transition-colors min-h-[44px]';

  return (
    <div ref={rootRef} className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={opts.title}>
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-life-surface border border-life-border/70 shadow-2xl p-5 space-y-4 life-motion-enter"
      >
        {opts.title && <h3 className="text-base font-semibold text-life-text">{opts.title}</h3>}
        {opts.message && <p className="text-sm text-life-muted whitespace-pre-line">{opts.message}</p>}

        {kind === 'passphrase' && (
          <div className="space-y-2">
            <div className="relative">
              <input
                ref={inputRef}
                type={show ? 'text' : 'password'}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setErr('');
                }}
                autoComplete={opts.confirmField ? 'new-password' : 'current-password'}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={opts.placeholder || 'Passphrase'}
                className={`${fieldCls} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 text-life-muted hover:text-life-text"
                aria-label={show ? 'Sembunyikan' : 'Tampilkan'}
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {opts.confirmField && value && (
              <input
                type={show ? 'text' : 'password'}
                value={again}
                onChange={(e) => {
                  setAgain(e.target.value);
                  setErr('');
                }}
                autoComplete="new-password"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={opts.confirmPlaceholder || 'Ulangi passphrase'}
                className={fieldCls}
              />
            )}
            {err && <p className="text-xs text-[#F29B87]">{err}</p>}
          </div>
        )}

        <div className="flex flex-wrap gap-2 justify-end">
          <Btn variant="secondary" onClick={cancel}>
            {opts.cancelLabel || 'Batal'}
          </Btn>
          {kind === 'confirm' && opts.altLabel && (
            <Btn variant="secondary" onClick={() => close('alt')}>
              {opts.altLabel}
            </Btn>
          )}
          <Btn type="submit" variant={opts.danger ? 'danger' : 'primary'}>
            {opts.okLabel || 'OK'}
          </Btn>
        </div>
      </form>
    </div>
  );
}

import { useEffect, useId, useRef } from 'react';
import { FOCUSABLE, wrapFocus, createStack, createScrollLock } from './dialogLogic.js';

const stack = createStack();
const scrollLock = createScrollLock();

// Perilaku dialog yang seragam: Escape menutup (hanya dialog paling atas),
// Tab terkurung di dalam dialog, scroll latar dikunci, fokus awal masuk ke dialog
// dan dikembalikan ke elemen pemicu saat ditutup.
// `ref` = elemen akar dialog (role="dialog").
export function useDialogBehavior({ open = true, onClose, ref }) {
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const root = ref.current;
    const previous = document.activeElement;
    stack.push(id);
    scrollLock.lock(document.body);

    const items = () => (root ? [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement) : []);
    if (root) {
      if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1');
      root.style.outline = 'none';
      if (!root.contains(document.activeElement)) (items()[0] || root).focus();
    }

    const onKey = (e) => {
      if (!stack.isTop(id)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current?.();
        return;
      }
      if (e.key === 'Tab' && root) {
        const list = items();
        const idx = wrapFocus(list, document.activeElement, e.shiftKey);
        if (idx === -2) { e.preventDefault(); root.focus(); }
        else if (idx >= 0) { e.preventDefault(); list[idx].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.remove(id);
      scrollLock.unlock(document.body);
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, [open, id, ref]);
}

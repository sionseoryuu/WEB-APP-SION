// Idle-time prefetching for likely next screens. Skips constrained connections/data-saver.
const IMPORTERS = [
  () => import('../business/BusinessView.jsx'),
  () => import('./FinanceOverview.jsx'),
  () => import('./RecurringView.jsx'),
  () => import('./TemplatesView.jsx'),
  () => import('./SearchModal.jsx'),
  () => import('./ExportModal.jsx'),
  () => import('./RecoverySettings.jsx'),
  () => import('./SecuritySettings.jsx'),
];

export function scheduleFeaturePrefetch() {
  try {
    const c = navigator.connection;
    if (c?.saveData || ['slow-2g', '2g'].includes(c?.effectiveType)) return;
    const run = () => IMPORTERS.forEach((load) => load().catch(() => {}));
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 1200);
  } catch { /* optional optimization */ }
}

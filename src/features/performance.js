// Lightweight, local-only performance instrumentation for QA.
// No metrics leave the device; values are exposed through window for E2E/DevTools.
const state = globalThis.__LIFE_OS_PERF__ || { marks: {}, measures: {}, vitals: {}, navigation: [] };
globalThis.__LIFE_OS_PERF__ = state;

export function mark(name) {
  try {
    performance.mark(`life-os:${name}`);
    state.marks[name] = performance.now();
  } catch { /* performance API unavailable */ }
}

export function measure(name, start, end) {
  try {
    const entry = performance.measure(`life-os:${name}`, `life-os:${start}`, end ? `life-os:${end}` : undefined);
    state.measures[name] = entry.duration;
    return entry.duration;
  } catch {
    return null;
  }
}

export function installPerformanceObservers() {
  if (!globalThis.PerformanceObserver) return;
  const observe = (type, handler, options = {}) => {
    try {
      const observer = new PerformanceObserver((list) => list.getEntries().forEach(handler));
      observer.observe({ type, buffered: true, ...options });
    } catch { /* browser does not support this metric */ }
  };
  observe('largest-contentful-paint', (entry) => { state.vitals.lcp = entry.startTime; });
  observe('layout-shift', (entry) => {
    if (!entry.hadRecentInput) state.vitals.cls = (state.vitals.cls || 0) + entry.value;
  });
  observe('event', (entry) => {
    if (entry.duration > (state.vitals.inp || 0)) state.vitals.inp = entry.duration;
  }, { durationThreshold: 40 });
}

export function markAppReady() {
  mark('app-ready');
  measure('startup', 'app-start', 'app-ready');
  globalThis.dispatchEvent?.(new CustomEvent('lifeos:app-ready', { detail: state }));
}


export function captureNavigationTiming() {
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav) return null;
    const item = {
      type: nav.type,
      redirect: nav.redirectEnd - nav.redirectStart,
      dns: nav.domainLookupEnd - nav.domainLookupStart,
      connect: nav.connectEnd - nav.connectStart,
      ttfb: nav.responseStart - nav.requestStart,
      domInteractive: nav.domInteractive,
      domContentLoaded: nav.domContentLoadedEventEnd,
      loadEventEnd: nav.loadEventEnd,
    };
    state.navigation = [item];
    return item;
  } catch { return null; }
}

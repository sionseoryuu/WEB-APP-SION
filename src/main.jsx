import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { applyTheme, loadTheme } from './theme.js';
import { DialogHost } from './features/dialog.jsx';
import { installPerformanceObservers, mark, markAppReady } from './features/performance.js';
import { scheduleFeaturePrefetch } from './features/prefetch.js';

mark('app-start');
installPerformanceObservers();

// Terapkan tema tersimpan sebelum render agar tidak berkedip
applyTheme(loadTheme());

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <DialogHost />
  </React.StrictMode>
);

requestAnimationFrame(() => { markAppReady(); scheduleFeaturePrefetch(); });

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW gagal:', err));
  });
}

# LIFE OS v23 — Real Browser Performance Foundations

## Tujuan
Menurunkan beban JavaScript kritis dan menambahkan telemetry performance lokal yang dapat diverifikasi lewat browser tanpa mengirim data penggunaan ke server.

## Perubahan
- Recharts dipindahkan dari import statis `App.jsx` ke dynamic import melalui `lazyRecharts.jsx`.
- QR scanner (`jsqr`) ditunda sampai alur scan benar-benar digunakan.
- Modul receipt OCR tetap dipanggil melalui dynamic import pada jalur pemindaian.
- Vite diberi stable vendor chunks untuk cache lintas deployment.
- Instrumentasi LCP, CLS, dan event duration/INP-like metric tersedia di `window.__LIFE_OS_PERF__` untuk QA.
- Preview gambar scan memakai `loading="lazy"` dan `decoding="async"`.
- Preconnect Google Identity Services ditambahkan untuk jalur OAuth.

## Validation
- Source regression: 9/9 checks v23.
- Full suite harus dijalankan dengan `npm test` pada environment dependency lengkap.
- Browser/Lighthouse harus dijalankan setelah install dependency untuk memperoleh angka nyata; v23 tidak mengklaim angka performance yang belum diukur.

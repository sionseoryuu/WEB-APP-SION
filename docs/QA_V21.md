# LIFE OS v21 — Browser QA & Accessibility Hardening

## Scope
v21 menambahkan browser-level smoke testing untuk shell aplikasi, pemeriksaan aksesibilitas dengan axe-core, dan regresi horizontal overflow pada desktop/mobile.

## Matrix
- Chromium desktop
- Chromium mobile emulation (Pixel 5)
- Dark color scheme
- Bahasa `id-ID`

## Browser checks
1. Page title dan root shell tersedia.
2. Console/page errors ditangkap sebagai kegagalan.
3. axe-core memblokir violation berdampak `serious` dan `critical`.
4. Mobile tidak boleh mengalami horizontal overflow pada initial shell.
5. Playwright report disimpan sebagai artifact CI ketika job selesai.

## CI
Job browser QA menjalankan build production, memasang Chromium, lalu menjalankan `npm run test:e2e`.

## Local
```bash
npm install
npx playwright install chromium
npm run build
npm run test:e2e
```

## Environment limitation saat pengembangan v21
Environment pembuatan ZIP tidak berhasil menyelesaikan `npm install` sebelum timeout, sehingga browser E2E dan build production **belum diklaim lulus secara lokal**. CI memiliki langkah instalasi dependency + Chromium yang diperlukan untuk verifikasi nyata.

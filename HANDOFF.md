# HANDOFF — LIFE OS (update 29 Nov 2026, v13 — BACA INI DULU)

> Dokumen ini ditulis agar sesi/asisten berikutnya bisa lanjut tanpa konteks percakapan. Perbarui bagian ini di akhir SETIAP langkah (pemilik proyek meminta ini karena batas sesi).

## Konteks pemilik & cara kerja
- Pemilik mengerjakan dari HP: upload zip lewat **Zip2Git** ke repo `sionseoryuu/WEB-APP-SION` (GitHub Pages sudah live). Build produksi diverifikasi lewat **GitHub Actions (`ci.yml`)** — satu-satunya tempat `vite build` bisa jalan. Hasil terakhir yang dilaporkan pemilik: build/CI **tanpa error** (zip sebelum langkah 5–6).
- Rencana jual ke banyak pengguna; ingin login Google + sinkron Drive per pengguna. Ganti tema SUDAH ADA (`theme.js`, `ThemeSettings.jsx`, dipakai di Profil & Settings) — jangan tawarkan lagi sebagai pekerjaan baru.
- Lingkungan asisten: tanpa jaringan, tanpa `node_modules`, tanpa browser. Bundling cek sintaks: `/opt/npm-tools/node_modules/.bin/esbuild src/main.jsx --bundle --packages=external --format=esm --loader:.js=jsx --outfile=/tmp/x.js`. Arsip `.7z` tidak bisa dibuka (minta `.zip`/teks).
- Aturan jujur: jangan klaim lulus untuk hal yang tak diuji (browser, vite build, OAuth/Drive, OCR, APK).


## Status saat ini (v13)
Kode di zip ini = hasil Tahap A, B, sebagian C, dan perbaikan a11y. Semua suite uji logika lulus di lingkungan asisten (`npm test`), tetapi **belum ada yang diuji di browser/HP** dan `vite build` hanya terverifikasi lewat GitHub Actions.
- **Tahap A (dialog):** hook `useDialogBehavior` di semua dialog. Selesai; diuji pemilik.
- **Tahap B (sinkron Drive):** deteksi konflik (sinkron, cadangan manual, cadangan otomatis), retry/timeout, antrean unggah + penyelesaian file ganda, pilihan "Muat dari Drive / Pakai perangkat ini / Nanti". Selesai di kode; belum diuji 2 perangkat nyata.
- **Tahap C (siap jual):** kebijakan privasi ID+EN (`src/features/privacyText.js` → `PRIVACY.md`) selesai. Sisa: alur "ganti HP" + bloker rilis di bawah.
- **A11y/kontras:** kontras WCAG AA otomatis di `theme.js`, teks kecil/transparan diperbaiki, Lighthouse CI (job `lighthouse`; aksesibilitas ≥ 90 wajib, lain = peringatan).

## Bloker rilis (perlu keputusan/tindakan pemilik)
1. Isi identitas & kontak penyelenggara: variabel build `VITE_PRIVACY_CONTACT` + ganti penanda `[ISI SEBELUM RILIS…]` di `PRIVACY.md` (atau `node scripts/gen-privacy.mjs`).
2. Tinjauan hukum (UU PDP, usia minimum, Syarat Layanan). `PRIVACY.md` hanyalah draf teknis.
3. Verifikasi klaim "OCR memuat berkas dari CDN pihak ketiga" di tab Network browser; ubah teks bila salah.
4. URL kebijakan privasi publik untuk layar persetujuan Google OAuth.

## Langkah berikutnya (urut)
1. Pemilik: push, lihat Actions → job `lighthouse` → tab Summary; kirim skor/laporan bila ada yang gagal.
2. Uji manual: restore/impor JSON (dialog), konflik 2 perangkat (akun Google sama), tema Terang & ukuran font baru.
3. Tahap C sisa: alur "ganti HP" (panduan + uji). Layar pemulihan salinan `prerestore`/`predrive` ditunda atas permintaan pemilik (salinan ada, belum ada UI).
4. Tahap D: CSP — JANGAN ditulis buta (Google GSI/Drive, Tesseract CDN, `api.anthropic.com` via Worker); uji di browser dulu.
5. Tahap E: performa (pecah `App.jsx` 11,6 ribu baris + `React.lazy`), Playwright + axe untuk layar dalam-aplikasi, responsif tablet/desktop.

## Catatan teknis penting
- **Jebakan nama:** di `LifeOsWorkspace` (`App.jsx`) ada `askConfirm` lokal `(title, message, onConfirm)`. Dialog berbasis Promise dari `features/dialog.jsx` diimpor sebagai `askDialog` (bentuk objek, `altLabel` → `'alt'`). `tests/t_shadow.mjs` menjaga ini.
- `backupToDrive(data, { wsId, expectModified, strict, force })`: `expectModified` = waktu cloud terakhir yang dilihat perangkat ini; `strict` = file ada tapi belum pernah dilihat → konflik; `force` = pengguna memilih menimpa. Unggahan diantrekan per ruang kerja. Pencegahan file ganda antar perangkat bersifat "pulihkan setelah kejadian" (Drive tak punya create-if-absent).
- Salinan keselamatan lokal: `lifeos:prerestore:<key>` (sebelum restore/muat dari Drive) dan `lifeos:predrive:<key>` (sebelum menimpa Drive). Belum ada UI pemulihannya.
- Tema: `ensureContrast` hanya menggeser warna yang < 4,5:1; tema lolos tidak berubah.
- Teks privasi satu sumber: ubah `privacyText.js`, jalankan `node scripts/gen-privacy.mjs`; `t_privacy` gagal bila `PRIVACY.md` basi.
- Jangan tawarkan "ganti tema" sebagai fitur baru (sudah ada: `theme.js`, `ThemeSettings.jsx`).

## Risiko terbuka
- `App.jsx` 11,6 ribu baris (ROADMAP #6). Ikon lucide `PackagePlus, PackageX, Landmark, ClipboardCheck, Settings2, UserPlus` belum diverifikasi di build asli (CI akan menunjukkan).
- Login Google = identitas sisi-klien (tanpa server verifikasi); peran/izin Owner/Admin/Viewer TIDAK boleh hanya di frontend — butuh backend. Cadangan Drive & localStorage tidak dienkripsi aplikasi.
- Skor audit awal (indikatif, bukan terukur): UX 58, UI 58, Usability 55, Responsive 50, A11y 55, Security 38, Completeness 60. Jangan beri skor baru tanpa bukti ukur (Lighthouse/Playwright).

## Dokumen lain
`README.md` (cara pakai & setup), `CHANGELOG.md`, `ROADMAP.md`, `PRIVACY.md`, `AI_SETUP.md`, `docs/` (SECURITY_REPORT, TEST_REPORT, AUDIT_REPORT, HANDOFF_ARCHIVE = log sesi lengkap).

## v16 — Visual Polish & Interaction Refinement
Status: siap diuji.

Fokus v16: konsistensi visual dan interaksi tanpa perubahan schema/data flow. Ditambahkan token spacing/radius, primitive touch/focus/press, skeleton shimmer yang reduced-motion aware, feedback save lokal, dan penyempurnaan layout dashboard mobile.

Regresi: 11/11 suite lulus. Build Vite belum terverifikasi di environment handoff karena dependency install timeout dan Vite tidak tersedia di `node_modules`.

File utama berubah:
- `src/index.css`
- `src/App.jsx`
- `src/ewallet/HomeView.jsx`
- `tests/t_v16.mjs`
- `docs/AUDIT_REPORT.md`
- `docs/TEST_REPORT.md`
- `CHANGELOG.md`

## v17 — Recovery & Safety Copy UI
Status: siap diuji.

Perubahan utama:
- `src/features/RecoverySettings.jsx`: layar untuk melihat/memulihkan/menghapus salinan `prerestore` dan `predrive` per workspace.
- `src/App.jsx`: Security → Pemulihan dan callback restore aman.
- `src/features/i18n.js`: label/panduan ID+EN.
- `tests/t_v17.mjs`: regresi source-level.

Validasi: `npm test` = **12/12 suite lulus**. Build browser/Vite belum diverifikasi di environment handoff.

Catatan: fitur yang memang sudah ada di source dan jangan dianggap pekerjaan baru: Goals, Subscriptions, Debts, Investments, Planner/Tasks/Kanban, Calendar, Habits, Notes, Shopping, AI advisor/smart command, QR/barcode scanning, generic POS tax, JSON encrypted export/import, dan pencarian menu. Pekerjaan berikut yang benar-benar tersisa berada pada hardening keamanan, multi-device/browser E2E, alur pindah HP/cloud recovery, serta ekspansi bisnis seperti multi-gudang/PO/printer bila memang dibutuhkan.


## v19 Security Hardening
- Drive OAuth token cache moved to sessionStorage.
- Added baseline CSP, Referrer-Policy, and Permissions-Policy metadata.
- Added `SECURITY.md` with deployment caveats.
- Added `tests/t_v19.mjs`.
- Important: application data remains in browser storage; this release does not represent full at-rest encryption.


## v20 — Deployment Security Hardening

Production header configs added: `public/_headers` for static hosts that support Netlify-style headers and `vercel.json` for Vercel. CSP/COOP intentionally preserve Google Identity Services popup authentication. v20 regression suite: `tests/t_v20.mjs`.

## v21 — Browser QA
- `npm run test:e2e`: menjalankan Playwright desktop + mobile.
- `npm run qa:browser`: Chromium-only shortcut.
- Browser QA CI memerlukan dependency install dan Chromium; report disimpan sebagai artifact.
- Local environment pembuatan v21 tidak berhasil menyelesaikan `npm install` sebelum timeout, sehingga E2E browser belum diklaim lulus lokal.

## v23 handoff
Focus: real browser performance foundations. Run `npm test`, `npm run build`, `npm run test:e2e`, and Lighthouse in CI/dependency-complete environment. Inspect `window.__LIFE_OS_PERF__` after app-ready for LCP/CLS/event-duration measurements. No telemetry is sent off-device.


## v31 — Tampilan desktop & mobile
Lihat `HANDOFF_V32.md` (baca dulu untuk sesi berikutnya; fitur HPP BBB+BTKL+BOP). Sebelumnya `docs/history/HANDOFF_V31.md`: header mobile dipangkas, Beranda dua kolom di desktop, perbaikan `.life-page` dan ekspor `rp` ganda. Render browser belum diverifikasi.

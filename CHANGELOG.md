
## v32.1 — HPP disederhanakan & margin dalam persen (29 Nov 2026)
- Tab HPP: tidak ada lagi istilah BBB/BTKL/BOP. Form berisi satu daftar **Komponen biaya** (nama × jumlah × harga satuan); hasil cukup Total HPP dan HPP per unit.
- Saran harga jual kini hanya memakai **Margin (%)** dari harga jual: harga = HPP ÷ (1 − margin%). Tampil harga jual, laba/unit, dan margin %. Pilihan Markup dihapus dari tampilan.
- Data lama tetap aman: baris bahan/upah/overhead digabung jadi satu daftar saat diedit; perhitungan berbasis markup dikonversi ke margin setara. Logika di `domain/hpp.js` tidak berubah.
- Tes: `t_v32b` diperbarui sesuai tampilan baru.

## v32 — Fitur HPP Produksi: BBB + BTKL + BOP (29 Nov 2026)
- Mode Bisnis: tab baru **HPP** (juga di Menu → Bisnis). Hitung Harga Pokok Produksi = Biaya Bahan Baku + Biaya Tenaga Kerja Langsung + Biaya Overhead Pabrik, dibagi jumlah hasil produksi → HPP per unit. Tiap komponen berisi banyak baris (nama × jumlah × harga satuan).
- Hasil: total per komponen, total HPP, HPP per unit, porsi BBB/BTKL/BOP (bar), saran harga jual (margin dari harga jual atau markup dari HPP) dan laba/unit terhadap harga jual produk tertaut.
- Perhitungan disimpan di `data.hppRecords` (kunci baru; data lama tanpa kunci ini tetap aman). Bisa diedit/dihapus. Tombol "Terapkan ke harga modal produk" menyalin HPP/unit ke `cost` produk tertaut (setara mengubah Harga modal manual di Produk; berlaku untuk penjualan berikutnya).
- Tidak mengubah jurnal/laporan: fitur ini kalkulator & pencatatan biaya produksi, belum membuat jurnal produksi.
- Kode: `src/business/domain/hpp.js` (logika murni), `src/business/BizHpp.jsx` (UI), terpasang lewat `bizLogic.js`, `BusinessView.jsx`, `App.jsx`, `services.js`, `restoreGuard.js`.
- Tes: `tests/t_hpp.mjs` (8 uji); `t_v28` diperbarui (daftar domain + `hpp`). 27/27 suite lulus; esbuild bersih; render SSR daftar HPP lulus. Form (Sheet), render browser, dan `vite build` belum diverifikasi. Lihat `HANDOFF_V32.md`.

## v31 — Rapikan Tampilan Desktop & Mobile (29 Nov 2026)
- Mobile: header global dipangkas ke Kembali/judul/Cari/Mask/Catat; Briefing, Bahasa, Pengaturan, Scan tetap ada di Menu/Profil. Tombol ikon header 44×44px. Orb blur latar disembunyikan di bawah `md`. Shell memakai `min-h-dvh`.
- Desktop: Beranda dua kolom (`.life-home-grid`, `max-w-5xl`); header tidak lagi berpotensi meluap di 1024–1280px.
- Akar masalah: `.life-page` menimpa `max-w-*` Tailwind → kini `:where(.life-page)`.
- Perbaikan build CI: `dataModel.js` kini mengekspor 4 fungsi yang diimpor `App.jsx` (sebelumnya tanpa export → Vite gagal); `case 'overview'` mati dihapus.
- Perbaikan: ekspor `rp` ganda di `domain/text.js` & `common.js` (impor ambigu di `bizLogic.js`); API publik tidak berubah.
- v31.1 (dari screenshot HP): header Mode Bisnis tidak lagi saling menimpa (status sinkron dipotong rapi, chip workspace ikon saja di mobile), tab aktif digulirkan ke tampilan, label Utang/Piutang membungkus rapi, label MENU sejajar.
- Pembersihan: hapus `DashboardView` & `MotionReveal` (kode mati, ±490 baris) dan `BUILD_STATUS.md` (usang); handoff/catatan v24–v30 dipindah ke `docs/history/`.
- Tes: `tests/t_v31.mjs` (22 pemeriksaan, termasuk cek impor↔ekspor seluruh `src`). 26/26 suite lulus; esbuild bersih. Render browser & `vite build` belum diverifikasi. Lihat `HANDOFF_V31.md`.

## v26 — Data Layer & Maintainability
- Extracted deterministic state templates and budget projection into `src/features/dataModel.js`.
- Extracted local persistence and client password KDF helpers into `src/features/storage.js`.
- Preserved storage keys, state shapes, JSON import/export compatibility, and PBKDF2 behavior.
- Added `tests/t_v26.mjs` with 10 boundary/regression checks.
- 21/21 Node test suites pass.

# LIFE OS v25 — Performance Baseline & CI Gates

- Added opt-in production asset baseline and +10% CI regression gate.
- Added `perf:baseline` and `perf:ci` commands.
- Added v25 regression tests and handoff documentation.

# v20 — Deployment Security Hardening

- Added production security headers for static hosting via `public/_headers`.
- Added equivalent Vercel response-header configuration via `vercel.json`.
- Added `X-Content-Type-Options`, `X-Frame-Options`, COOP, restrictive Permissions-Policy, and CSP deployment guidance.
- Kept Google Identity Services / Drive OAuth popup compatibility in CSP/COOP.
- Corrected privacy copy so Drive access-token storage matches v19 session-scoped behavior.

## v18 — Device Migration Readiness (29 Nov 2026)
- Menambahkan panduan **Pindah HP** dari layar Pemulihan, dengan alur portable berbasis backup JSON terenkripsi.
- Menjelaskan perbedaan antara salinan keselamatan lokal (`prerestore`/`predrive`) dan backup portable untuk perangkat baru.
- Tombol panduan dapat membuka alur Ekspor JSON langsung.
- Konfirmasi restore/hapus salinan di RecoverySettings dipindahkan dari `window.confirm` ke dialog terpadu yang sudah memiliki focus trap, Escape handling, dan scroll lock.
- Ditambahkan `tests/t_v18.mjs` untuk regresi migrasi dan dialog.
- Verifikasi: **13/13 test suite lulus**.
- Build produksi belum diverifikasi karena dependency Vite belum tersedia di environment ini.

## v16 — Visual Polish & Interaction Refinement (29 Nov 2026)

- Menambahkan token spacing/radius dan primitive UI bersama untuk menjaga konsistensi jarak, label, metadata, target sentuh, focus state, dan feedback tekan tanpa mengubah struktur data atau rute.
- Menambahkan skeleton shimmer yang menghormati `prefers-reduced-motion` untuk state loading yang membutuhkan placeholder pada implementasi UI berikutnya.
- Menambahkan feedback penyimpanan lokal yang eksplisit (`Menyimpan…` / `Tersimpan` / `Gagal menyimpan`) dengan `aria-live`; jalur persistensi tetap synchronous dan offline-first.
- Memperhalus dashboard mobile: grid aksi/pintasan lebih adaptif pada layar sangat sempit, kartu metrik lebih mudah disentuh, spacing vertikal lebih konsisten, dan tombol ikon memenuhi target sentuh 44px.
- Memperhalus transisi interaksi dengan primitive `life-press`, tanpa mengubah alur navigasi atau data.
- Mempertahankan dark brown + warm accent, seluruh modul, struktur data, ekspor/impor JSON, sinkronisasi, dan identitas navigasi v15.
- Verifikasi v16: seluruh 10 test suite lulus; build Vite akan diverifikasi setelah dependensi tersedia.

# CHANGELOG

## V2 — Fase 1 & 2 (parsial) — 28 Nov 2026
Dasar: `life-os-audited.zip` (superset dari `life-os-allinone_8.zip`; perbedaan hanya HANDOFF, README, App.jsx, index.css + AUDIT_REPORT).

### Ditambahkan (logika murni, teruji, BELUM terhubung ke UI)
- `src/features/vaultCrypto.js` — enkripsi backup AES-256-GCM, kunci dari passphrase via PBKDF2-SHA256 (310.000 iterasi), salt & IV acak, integritas GCM. Kunci tidak disimpan.
- `src/features/financeCalc.js` — net worth (kas + piutang − utang), skor kesehatan keuangan (rasio tabungan, runway dana darurat, beban utang), simulasi pelunasan, progres target, total langganan. Semua dari data nyata; skor `null` bila data kurang (bukan angka dummy).
- `tests/t_v2.mjs` — 9 uji baru.

### Diubah di App.jsx (langkah 2)
- **Ekspor JSON**: meminta passphrase; diisi → file `.enc.json` terenkripsi AES-256-GCM; kosong → plaintext dengan notifikasi jelas "tanpa enkripsi"; batal → tidak ada file.
- **Impor/Restore JSON & Restore Drive** (satu jalur `handleImportJson`): mendukung backup terenkripsi (minta passphrase, pesan jelas bila salah/rusak); validasi format; **ringkasan dampak** (jumlah data sekarang → sesudah, peringatan bila berkurang) + konfirmasi; **salinan pra-restore** disimpan di `localStorage` key `lifeos:prerestore:<workspaceKey>` (1 salinan terakhir) sebelum menimpa.
- Bug diperbaiki: file non-JSON sebelumnya gagal diam-diam; kini muncul pesan error.
- Baru: `src/features/restoreGuard.js` + 1 uji.

### Langkah 3
- `tests/t_accounting.mjs` (5 uji): bon dengan 2 pembayaran sebagian, laba kotor, penyusutan, skenario gabungan (jurnal per entri seimbang, neraca saldo & neraca seimbang, kas akhir Arus Kas = kas Neraca), nilai persediaan = stok fisik. Tidak ditemukan bug di mesin akuntansi; satu kegagalan awal berasal dari fixture uji (stok tanpa stok awal), bukan kode aplikasi.
- `src/features/migrations.js`: migrasi skema V2 aditif + idempoten + rollback yang menolak bila ada data pengguna (belum dipanggil dari aplikasi; menunggu UI Goals/Langganan).
- `.github/workflows/ci.yml`: menjalankan 3 suite uji + `npm run build` di CI (satu-satunya tempat build Vite bisa diverifikasi).

### Langkah 4 — Ikhtisar Keuangan (UI baru)
- `src/features/FinanceOverview.jsx`, rute `overview`, menu "Ikhtisar" (grup Keuangan di Menu + sidebar). Isi: kekayaan bersih (dengan rincian & catatan selisih dari Beranda), skor kesehatan keuangan (rumus ditampilkan, "belum cukup data" bila tanpa pemasukan), grafik pemasukan vs pengeluaran 6 bulan, alokasi aset, simulasi pelunasan utang (read-only, tidak mengubah data).
- `financeCalc.js` diselaraskan dengan `derived` di App.jsx: saldo kini menghitung transfer antar-rekening, kekayaan bersih memasukkan investasi & dana tabungan. (Versi awal mengabaikan transfer — dikoreksi + diuji.)
- Temuan: modul Langganan, Tabungan/Target, Investasi, Utang, Anggaran, Habit, Tugas, Kalender, Catatan SUDAH ADA di aplikasi. `migrations.js` (goals/subscriptions) karena itu tidak diperlukan sekarang dan tidak dipakai; pekerjaan V2 untuk modul-modul itu = penyempurnaan, bukan modul baru.
- Verifikasi: bundling esbuild OK + 12 uji logika. BELUM dirender di browser (kemungkinan bug tampilan/tema belum terdeteksi).

### Tidak diubah
Skema data, key LocalStorage lama, Drive sync/backup otomatis (tetap plaintext). Tidak ada migrasi → data lama aman.

### Langkah 5 — Dialog passphrase & konfirmasi (28 Nov 2026)
- `src/features/dialog.jsx` (`askPassphrase`, `askConfirm`, `DialogHost` di `main.jsx`): menggantikan `window.prompt/confirm` di ekspor, impor/restore, dan restore Drive. Passphrase kini tersamar (ada tombol tampilkan), ekspor meminta konfirmasi ulang passphrase (min. 8 karakter). Audit: tidak ada `innerHTML`/`dangerouslySetInnerHTML`/`eval` di `src`. Temuan: `App.jsx` memuat `lenis` dari `esm.sh` saat runtime (dependensi pihak ketiga di luar bundel).
- `lenis` kini dependensi npm (`package.json`, versi 1.1.20) dan dimuat via `import('lenis')`, bukan dari `esm.sh`; jalur cadangan scroll native tetap ada bila gagal.
- Verifikasi: bundling esbuild OK, 27 uji lulus. Dialog BELUM dicoba di browser.

### Langkah 6 — Label periode & service worker (29 Nov 2026)
- Label bulan yang tertulis tetap ("November 2026 inflows", "Pengeluaran November per Kategori", "Ringkasan Kas November", "Paid/Lunas (Nov)") kini mengikuti bulan berjalan lewat placeholder `{month}`/`{monthYear}`/`{mon}` di `t()`. Teks `today_banner_date` yang tak terpakai dihapus.
- `public/sw.js`: hanya aset statis (script/style/image/font) yang di-cache; GET dinamis tidak. Tes regresi `tests/t_sw.mjs` (3 uji) ditambahkan ke CI.
- Catatan: zip handoff tidak memuat patch SW sebelumnya, jadi ditulis ulang di sini.

### Langkah 7 — Penyatuan perilaku dialog (Tahap A, 29 Nov 2026)
- Baru: `features/dialogLogic.js` (murni: `wrapFocus`, `createStack`, `createScrollLock`) dan `features/useDialogBehavior.js` (hook). Seragam untuk semua dialog: Escape menutup hanya dialog teratas, Tab terkurung (focus trap), scroll latar terkunci (aman untuk dialog bertumpuk), fokus awal masuk ke dialog dan dikembalikan ke pemicu saat ditutup.
- Dipakai oleh: `Sheet` (`ui.jsx`, kini juga `aria-labelledby`), `MenuSheet` (`ewallet/parts.jsx`), `WorkspaceSheet`, `SearchModal` (listener Escape lama dihapus), `dialog.jsx`. Tombol latar "Tutup" kini `tabIndex=-1` + `aria-hidden` (tidak mengganggu urutan Tab; tombol X tetap ada).
- `Modal` di `App.jsx` (dipakai 23 form/dialog, sebelumnya tanpa `role=dialog`, Escape, focus trap) kini memakai hook yang sama + `aria-labelledby`; `ConfirmDialog` ikut karena dibangun di atas `Modal`.
- Sengaja tidak disentuh: `LockScreen` dan penutup privasi (`fixed inset-0 z-[99]`) di `App.jsx` — bukan dialog yang boleh ditutup.
- Tes: `tests/t_dialog.mjs` (16 uji) + masuk CI. Bundling esbuild OK. Perilaku di browser (fokus, Escape, scroll lock di iOS) BELUM diuji.

### Langkah 8 — Audit login Google & sinkron Drive (Tahap B, 29 Nov 2026)
Temuan yang diperbaiki:
- **Data hilang di multi-perangkat (utama):** sinkron adalah "tulis ulang seluruh file" tanpa cek versi; perangkat yang mengirim belakangan menimpa perubahan perangkat lain. Kini `backupToDrive(..., { expectModified })` menolak dengan `drive_conflict` bila file Drive lebih baru dari yang diketahui perangkat; `cloudPush` lalu berhenti (status "Ada versi lebih baru di Drive"), memuat versi Drive, dan menawarkan pilihan lewat dialog: "Muat dari Drive" (data perangkat ini disimpan dulu ke `lifeos:prerestore:<key>`; bila gagal menyimpan, tidak mengganti apa pun) atau "Nanti" (Drive tidak ditimpa). `getSeen()` (`lifeos:drive_seen:<ws>`) mencatat waktu cloud terakhir dari unggah/unduh APA PUN, termasuk Cadangan manual, agar tidak ada konflik palsu.
- **Tanpa batas waktu / retry:** `api()` kini punya timeout 30 dtk (AbortController) dan retry (600 ms, 1,8 dtk) untuk GET/PATCH/DELETE pada 429/5xx/jaringan putus. POST (buat file) TIDAK diulang agar tidak membuat file ganda.
- **Galat jaringan salah dikira galat izin:** timeout kini `drive_network_timeout`/`drive_network` (bukan `drive_timeout` yang memicu "perlu masuk ulang").
- **Kueri Drive:** id ruang kerja divalidasi (`/^[A-Za-z0-9]+$/`, selain itu `drive_bad_ws`) sebelum masuk ke kueri `name='...'`.
- Tes: `tests/t_drive.mjs` (11 uji, fetch palsu) + masuk CI. Bundling OK.
Temuan yang BELUM diperbaiki (lihat HANDOFF "Keamanan & batas"): cadangan Drive tidak terenkripsi; token akses 1 jam di `localStorage`; "login Google" hanya identitas sisi-klien, bukan autentikasi server; race find-then-create bisa membuat file ganda; `autoBackup.js` (alur lama) belum memakai `expectModified`; tidak ada pembersihan versi lama di Drive.

### Langkah 9 — Sisa Tahap B (29 Nov 2026)
- **Perbaikan bug:** `askConfirm` lokal di `LifeOsWorkspace` menimpa impor dari `dialog.jsx`; konfirmasi restore/impor JSON dan dialog konflik Drive memanggil fungsi yang salah. Kini lewat alias `askDialog`; `tests/t_shadow.mjs` menjaga regresi.
- Cadangan otomatis (`autoBackup.js`) dan cadangan manual (`DriveBackup.jsx`) memeriksa konflik (`expectModified`/`strict`); konflik = tidak menimpa, status `conflict`, banner + tombol "Timpa Drive" dengan konfirmasi.
- `driveSync.js`: antrean unggahan per ruang kerja, deteksi & penyelesaian file ganda setelah POST (yang paling awal dibuat dipertahankan), opsi `strict` dan `force`.
- Dialog konflik sinkron kini 3 pilihan: Muat dari Drive / Pakai perangkat ini (versi Drive disimpan dulu di `lifeos:predrive:<key>`) / Nanti. `askConfirm` di `dialog.jsx` mendukung `altLabel` (mengembalikan `'alt'`).
- Tes: `t_drive` 16, `t_autobackup` 7, `t_shadow` 4 (masuk CI). Bundling OK. Belum diuji di browser/perangkat nyata.

### Langkah 10 — Kebijakan privasi (Tahap C, 29 Nov 2026)
- `privacyText.js` (ID+EN, sumber tunggal) → `PRIVACY.md` (`scripts/gen-privacy.mjs`) + `PrivacyPolicy.jsx` (halaman Profil, Sheet di Onboarding).
- Koreksi: Onboarding ID tidak lagi berjudul "terenkripsi"; teks kini menyatakan data tersimpan tidak dienkripsi aplikasi. README: Firebase dihapus.
- `tests/t_privacy.mjs` (19 uji, CI): klaim dicocokkan dengan kode. Bloker rilis (kontak penyelenggara, tinjauan hukum/UU PDP, verifikasi CDN OCR) di HANDOFF. Belum diuji di browser.

### Langkah 11 — Target skor 90 yang terukur (29 Nov 2026)
- `theme.js`: `ensureContrast` memaksa kontras ≥ 4,5:1 untuk teks redup & aksen (tema Terang sebelumnya gagal; tema lolos tidak berubah). 37 teks 9–10px → 11px; 16 teks redup transparan → penuh. `<main>` di Onboarding, `<nav aria-label>`, meta deskripsi, `<noscript>`.
- Lighthouse CI (`lighthouserc.json`, job `lighthouse`, ringkasan di Summary): aksesibilitas ≥ 90 wajib; lainnya peringatan. `tests/t_a11y.mjs` (15 uji). Skor nyata belum pernah dijalankan; performa kemungkinan < 90 (bundel besar).

### Langkah 12 — Perapian proyek (29 Nov 2026)
- `docs/`: AUDIT/SECURITY/TEST_REPORT dipindah (TEST_REPORT ditulis ulang, SECURITY_REPORT diberi pembaruan v10–v12); log sesi lama HANDOFF diarsipkan apa adanya ke `docs/HANDOFF_ARCHIVE.md`; `HANDOFF.md` dan `ROADMAP.md` ditulis ulang ringkas dan terkini.
- `npm test` (`scripts/run-tests.mjs`, ringkasan per suite; CI memakainya), `.env.example`, `.nvmrc` (20), `engines`, `.gitignore` dirapikan, README (perintah, struktur folder, variabel, dokumen).
- Tidak ada kode yang dihapus: tidak ada file sumber yatim (`migrations.js` dipakai uji).

## Belum dikerjakan
Lihat ROADMAP.md.

### Langkah 13 — Mobile UX refinement (29 Nov 2026)
- Navigasi bawah: target sentuh item utama minimal 48px; tombol Menu tengah sedikit diperkecil pada layar kecil agar tidak mendominasi.
- Menu fitur: tinggi lembar mengikuti `dvh` dan mendukung overscroll containment; kolom fitur menjadi 3 pada ponsel sempit (4 mulai breakpoint `sm`) dengan target sentuh lebih lapang.
- Pencarian menu dibuat sticky saat daftar fitur digulir; aksi cepat diberi area sentuh dan feedback tekan yang lebih jelas.
- CSS mobile: scroll-padding/scroll-margin untuk kontrol form serta baseline tinggi kontrol sentuh 44px.
- Tidak mengubah ID navigasi, alur data, ekspor/impor JSON, atau modul fitur.
- Validasi: perubahan source diperiksa secara statis. Build dan pengujian interaksi di perangkat fisik tetap perlu dijalankan.

## v17 — Recovery & Safety Copy UI (29 Nov 2026)
- Menambahkan layar **Pemulihan & Salinan Keselamatan** di Kunci Aplikasi → Pemulihan.
- Salinan `lifeos:prerestore:<workspace>` dan `lifeos:predrive:<workspace>` yang sebelumnya dibuat diam-diam kini dapat dilihat, dipulihkan, atau dihapus.
- Pemulihan menggunakan validasi backup yang sama dengan alur JSON restore dan tidak menghapus salinan keselamatan sebelum restore berhasil.
- Ditambahkan panduan eksplisit bahwa salinan keselamatan bersifat lokal-perangkat; untuk pindah HP gunakan ekspor JSON terenkripsi sebagai jalur portabel.
- Ditambahkan `tests/t_v17.mjs` (8 pemeriksaan source-level).
- `npm test`: **12/12 suite lulus**.
- Build produksi belum dapat diverifikasi di environment ini karena Vite/dependency tidak tersedia.


## v19 — Security Hardening
- Added a production baseline Content Security Policy in `index.html` with restricted script, network, object, frame, worker, and form sources.
- Added Referrer-Policy and Permissions-Policy metadata.
- Moved Google Drive OAuth access-token caching from persistent `localStorage` to session-scoped `sessionStorage`.
- Added security UI copy explaining Drive token session lifetime.
- Added regression coverage in `tests/t_v19.mjs`.

Note: the app still stores LIFE OS application data locally in browser storage; v19 does not claim full at-rest encryption of that application data.

## v21 — Browser QA & Accessibility Hardening
- Menambahkan Playwright E2E untuk Chromium desktop dan mobile Chrome (Pixel 5).
- Menambahkan axe-core untuk memblokir violation accessibility berdampak serious/critical pada shell awal.
- Menambahkan smoke check console/page errors dan horizontal overflow mobile.
- Menambahkan browser-qa job CI yang build, memasang Chromium, menjalankan E2E, dan mengunggah report.
- Menambahkan `docs/QA_V21.md` sebagai dokumentasi matriks dan batasan validasi.

## v22 — Performance / Code Splitting
- Mengubah screen dan modal feature modules menjadi `React.lazy`.
- Menambahkan `Suspense` fallback skeleton yang accessible.
- Menjaga named exports `WeeklyModal`, `WorkspaceSheet`, dan `WorkspaceChip` melalui lazy loaders.
- Menambahkan regresi `t_v22.mjs`.

## v23 — Performance & Browser Measurement Foundations
- Deferred Recharts, QR scanner, dan receipt OCR module paths.
- Added stable vendor chunks for Vite production caching.
- Added local-only LCP/CLS/event-duration instrumentation.
- Optimized scanned image preview decoding/loading.
- Added Google OAuth preconnect.

## v24 — Runtime Performance Pass
- Added constrained-connection-aware idle prefetching.
- Added local Navigation Timing capture.
- Added browser runtime performance smoke test.
- Added production asset size diagnostic.

## v27 — Financial Domain Extraction
- Extracted financial calculations into `src/features/finance/` domain modules.
- Kept `financeCalc.js` as a compatibility facade.
- Replaced the large App.jsx derived-finance calculation with `buildFinanceDerived`.
- Added regression coverage for the new finance boundary.

## v28 — Business Domain Extraction
- Split pure business calculations into `src/business/domain/*` modules.
- Preserved `src/business/bizLogic.js` as a stable compatibility facade.
- Kept business UI imports and data contracts stable.
- Added `tests/t_v28.mjs`.

## v29 — Workspace & Data Isolation Hardening
- Added scoped local workspace storage guard and internal workspace metadata.
- Legacy workspace blobs are stamped on first safe read.
- Mismatched workspace metadata is rejected instead of silently loaded.
- Workspace IDs are validated against the Drive-safe alphanumeric format.
- JSON data model/export format remains unchanged.

## v30 — Google Drive Sync & Conflict Resolution Hardening
- Tambah pemeriksaan `headRevisionId` untuk konflik lintas perangkat.
- Simpan revision metadata per workspace pada alur sync utama.
- Pertahankan fallback `modifiedTime` untuk kompatibilitas backup lama.
- Tambah regression test konflik revision.

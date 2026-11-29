# Arsip HANDOFF (log sesi v7–v12, apa adanya)

Riwayat terperinci per sesi. Status terkini ada di `../HANDOFF.md`; dokumen ini hanya untuk menelusuri keputusan lama.

## Yang dikerjakan di sesi v12 (langkah 11 — target skor ≥ 90, TERUKUR)
**Prinsip:** skor kategori audit awal (UX/UI/Usability/Responsive, lihat bawah) tidak bisa dihitung ulang tanpa browser, jadi TIDAK ada angka baru. Yang dikerjakan: perbaikan penyebab nyata + pengukuran otomatis di CI.
1. **Kontras WCAG AA otomatis** (`theme.js` `ensureContrast`, dipakai `deriveColors`): teks redup & aksen digeser ke arah warna teks hanya bila kontrasnya < 4,5:1; tema yang sudah lolos TIDAK berubah (cokelat bawaan diuji identik). Sebelumnya tema **Terang** gagal (aksen 4,14; redup di kartu 4,37; tombol utama = teks `bg` di atas `accent`). Berlaku juga untuk tema kustom pengguna; bila warna teks pilihan pengguna sendiri tak terbaca di latar, jatuh ke warna teks (batas yang mungkin).
2. 37 teks `text-[9px]/[10px]` → `text-[11px]`; 16 teks `text-life-muted/NN` (transparan, kontras < 4,5) → `text-life-muted`.
3. Landmark: Onboarding root `<main>`; `<nav aria-label>` di BottomNav & sidebar. `index.html`: deskripsi meta yang sebenarnya, `color-scheme`, `<noscript>`.
4. Audit statis menemukan 0 tombol hanya-ikon tanpa label dan 0 `<img>` tanpa alt (hitungan awal "32" salah: ekspresi `{t(...)}` ikut terhitung kosong).
5. **Lighthouse CI** (`lighthouserc.json`, job `lighthouse` di `ci.yml`, `scripts/lh-summary.mjs` → ringkasan skor di tab Summary GitHub Actions): emulasi mobile, 3 kali jalan, halaman awal (Onboarding). **Aksesibilitas < 90 = gagal (error)**; best-practices/SEO/performa < 90 = peringatan. Laporan lengkap = artifact `lighthouse-report`. Job terpisah supaya uji logika tetap terbaca.
6. `tests/t_a11y.mjs` (15 uji, CI): AA semua tema bawaan + 400 tema kustom acak, bukan teks kecil/transparan, tombol berlabel, landmark, meta dasar.

### Yang BELUM dijamin
- Skor Lighthouse nyata belum pernah dijalankan (tidak ada Chrome/jaringan di sini). Pin `@lhci/cli@0.14.0` belum diuji di CI.
- **Performa kemungkinan < 90**: satu bundel besar (`App.jsx` 11,6 ribu baris, recharts, dsb.). Perbaikan sebenarnya = pecah `App.jsx` + `React.lazy` per rute (ROADMAP #6); sengaja tidak dikerjakan buta. Jangan anggap peringatan performa sebagai regresi baru.
- Lighthouse hanya mengukur halaman awal. Layar di dalam aplikasi (setelah login) butuh Playwright + axe (ROADMAP #4).
- Kontras dihitung pada warna tema; teks di atas gambar/gradien/`opacity` komponen lain tidak tercakup.
- Skor audit awal tetap: UX 58, UI 58, Usability 55, Responsive 50, A11y 55 (indikatif). Jangan beri skor baru tanpa bukti ukur.

### Cara membaca hasil
GitHub → Actions → run terbaru → job **lighthouse** → tab **Summary** (tabel skor). Bila aksesibilitas gagal, unduh artifact `lighthouse-report` dan kirim ke asisten untuk diperbaiki berdasarkan audit yang gagal.

## Status uji v12
`t_v71` 10, `t_v2` 12, `t_accounting` 5, `t_sw` 3, `t_dialog` 16, `t_drive` 16, `t_autobackup` 7, `t_shadow` 4, `t_privacy` 19, `t_a11y` 15 — lulus; bundling esbuild OK. TIDAK diuji: `vite build`, Lighthouse nyata, tampilan di HP (terutama tema Terang & ukuran font baru).

## Yang dikerjakan di sesi v11 (langkah 10 — Tahap C: kebijakan privasi)
1. `src/features/privacyText.js` = sumber tunggal teks kebijakan (ID+EN). `PRIVACY.md` dibuat darinya: `node scripts/gen-privacy.mjs` (jalankan ulang setelah mengubah teks; `t_privacy` gagal bila basi).
2. UI: `features/PrivacyPolicy.jsx`; Profil → baris "Kebijakan privasi" (halaman `privacy` di `ProfileView.jsx`); Onboarding langkah 2 punya tautan "Baca kebijakan privasi lengkap" (Sheet).
3. **Koreksi klaim berlebihan:** teks Onboarding ID berjudul "Privasi aman & terenkripsi" (EN sudah "in transit") — padahal data lokal & cadangan Drive TIDAK dienkripsi aplikasi. Kini judul/isi jujur di kedua bahasa. README: baris usang "Firebase" dihapus (tak ada kode Firebase).
4. Klaim diverifikasi terhadap kode (`tests/t_privacy.mjs`, 19 uji, masuk CI): scope `drive.file`, token di localStorage, cadangan Drive plaintext, ekspor AES-GCM+PBKDF2, AI struk mati tanpa `VITE_AI_API`, tidak ada kode pelacak/analitik/Firebase.

### BLOKER RILIS (belum bisa saya isi / putuskan)
- **Identitas penyelenggara & email kontak**: isi `VITE_PRIVACY_CONTACT` (tampil di aplikasi) dan ganti penanda `[ISI SEBELUM RILIS…]` di `PRIVACY.md` (atau generate ulang dengan kontak).
- **Tinjauan hukum**: teks ini DRAF teknis, bukan nasihat hukum. Penjualan ke banyak pengguna di Indonesia terkait UU PDP (dasar pemrosesan, hak subjek data, usia minimum/persetujuan orang tua, pemberitahuan insiden). Belum ada bagian tentang itu.
- **Klaim OCR/CDN belum diverifikasi di browser:** teks menyebut pustaka OCR memuat berkas dari CDN pihak ketiga (perilaku bawaan `tesseract.js`, sesuai catatan Tahap D). Cek tab Network sekali; bila berkas ternyata di-host sendiri, ubah teks (dan itu juga meringankan CSP di Tahap D).
- Syarat Layanan / ToS belum ada. Halaman Google OAuth consent butuh URL kebijakan privasi publik (mis. GitHub Pages `…/PRIVACY` atau halaman sendiri).
- Layar pemulihan salinan `prerestore`/`predrive` (dilewati atas permintaan pemilik) masih terbuka; kebijakan menyebut salinan ini.

## Status uji v11
Semua suite: `t_v71` 10, `t_v2` 12, `t_accounting` 5, `t_sw` 3, `t_dialog` 16, `t_drive` 16, `t_autobackup` 7, `t_shadow` 4, `t_privacy` 19 — lulus; bundling esbuild OK. TIDAK diuji: `vite build`, render Sheet/halaman privasi di HP.

## Langkah berikutnya
Perpindahan perangkat (Tahap C sisa: alur panduan "ganti HP" + uji), lalu Tahap D (CSP — uji di browser dulu) dan E.

## Yang dikerjakan di sesi v10 (langkah 9 — sisa Tahap B)
1. **BUG NYATA di `App.jsx` (ditemukan lewat pembacaan kode, bukan dijalankan):** di dalam `LifeOsWorkspace` ada `askConfirm` lokal `(title, message, onConfirm)` yang MENIMPA impor `askConfirm` dari `dialog.jsx`. Tiga pemanggilan berbentuk objek (konfirmasi restore/impor JSON ×2, dialog konflik Drive) memanggil fungsi yang salah (judul = objek, tanpa callback) → dialog tidak berfungsi/bisa error render. Perbaikan: impor dialog kini `askConfirm as askDialog`; ketiganya memakai `askDialog`. Pelindung regresi: `tests/t_shadow.mjs` (masuk CI). Jalur restore & konflik BELUM dicoba di browser — uji ulang.
2. **Cadangan otomatis kini cek konflik** (`autoBackup.js`): memakai `expectModified: getSeen()` + `strict`. Status baru `'conflict'` (prefs `conflict:true`), tanpa menimpa. Notifikasi maks 1×/hari (`lifeos:backup:conflict-ping`). `runAutoBackup(..., { overwrite:true })` untuk menimpa atas pilihan pengguna.
3. **Cadangan manual & aktifkan otomatis** (`DriveBackup.jsx`): `writeGuarded()` — bila Drive lebih baru/belum pernah dilihat perangkat ini → dialog "Timpa Drive?" (danger); batal = Drive tidak diubah. Banner konflik + tombol "Timpa Drive" di panel cadangan otomatis. Teks baru di `i18n.js` (`bk_conflict_*`, `bk_overwrite`, `bk_later`).
4. **File ganda** (`driveSync.js`): `backupToDrive` kini diantrekan per ruang kerja (`withLock`) sehingga dua unggahan dalam satu tab tak bisa sama-sama membuat file. Antar perangkat: setelah POST, `settleDuplicates` — file yang dibuat paling awal (createdTime, lalu id) dipertahankan; salinan yang kalah dihapus oleh pembuatnya dan dilaporkan `drive_conflict`. Opsi baru `strict` (file ada tapi belum pernah dilihat = konflik) dan `force` (menimpa atas pilihan pengguna). POST tetap TIDAK diulang.
5. **Pilihan "Pakai perangkat ini"** di dialog konflik sinkron (`askDialog` dengan `altLabel`, mengembalikan `'alt'`): konfirmasi ulang (danger) → versi Drive disimpan dulu di `localStorage` `lifeos:predrive:<workspaceKey>` (gagal simpan = batal) → `backupToDrive(..., { force:true })`. Jalur manual (`DriveBackup`) tidak menyimpan salinan Drive (hanya konfirmasi danger); pengguna bisa "Pulihkan" dulu.

## Status uji v10 (dijalankan setelah perubahan terakhir)
`t_v71` 10/10, `t_v2` 12/12, `t_accounting` 5/5, `t_sw` 3/3, `t_dialog` 16/16, `t_drive` 16/16 (+5 baru), `t_autobackup` 7/7 (baru), `t_shadow` 4/4 (baru), bundling esbuild OK. TIDAK diuji: `vite build`, render UI (dialog 3 tombol, banner konflik), 2 perangkat nyata, Google OAuth/Drive asli, OCR.
**Batas jujur:** pencegahan file ganda antar perangkat bersifat "pemulihan setelah kejadian" (Drive tak punya create-if-absent); dua perangkat yang membuat bersamaan bisa sesaat punya dua file sampai salah satu terhapus. Salinan `lifeos:predrive:*` dan `lifeos:prerestore:*` BELUM punya UI pemulihan (ROADMAP #2).

## Langkah berikutnya (setelah v10)
- Uji manual: (a) restore/impor JSON (dialog), (b) 2 tab/2 perangkat akun Google sama: ubah di A tanpa sinkron, ubah di B → dialog 3 tombol; (c) matikan/nyalakan cadangan otomatis saat Drive sudah berisi data perangkat lain.
- UI pemulihan salinan `prerestore`/`predrive`; lalu Tahap C (privasi/jual), D (CSP, uji di browser dulu), E (UX/responsif/a11y).


## Yang dikerjakan di sesi sebelumnya (langkah 5–6)
1. `src/features/dialog.jsx` (`askPassphrase`, `askConfirm`, `DialogHost` di `main.jsx`) menggantikan `window.prompt/confirm` di ekspor/impor/restore (`App.jsx` ±10240–10300, `DriveBackup.jsx`). Passphrase tersamar + konfirmasi ulang saat ekspor. BELUM dicoba di browser.
2. `lenis` jadi dependensi npm (`package.json` 1.1.20), `import('lenis')` — bukan lagi dari `esm.sh`.
3. Label bulan basi diperbaiki: placeholder `{month}`/`{monthYear}`/`{mon}` di `I18N` + resolusi di `t()` (`App.jsx` ±9084) berbasis `CURRENT_MONTH`. `today_banner_date` (tak terpakai) dihapus.
4. `public/sw.js`: hanya `script|style|image|font` yang di-cache; `tests/t_sw.mjs` (3 uji) masuk CI. (Zip handoff dari asisten lain TIDAK memuat patch ini; ditulis ulang.)
5. Audit: tidak ada `innerHTML`/`dangerouslySetInnerHTML`/`eval` di `src`.

## Status uji (semua dijalankan setelah perubahan terakhir)
`t_v71` 10/10, `t_v2` 12/12, `t_accounting` 5/5, `t_sw` 3/3, `t_dialog` 16/16, `t_drive` 11/11, bundling esbuild OK. TIDAK diuji: `vite build`, render UI, E2E, responsif, a11y, Lighthouse, Google OAuth/Drive, OCR.

## LANGKAH BERIKUTNYA (disepakati: bertahap, tiap tahap = zip + uji + update dokumen ini)
**Tahap A — Penyatuan dialog (UX + a11y): SELESAI sebagian (langkah 7, lihat CHANGELOG).** Hook `useDialogBehavior` sudah dipakai Sheet, Modal (App.jsx), MenuSheet, WorkspaceSheet, SearchModal, dialog.jsx. `Modal` utama di `App.jsx` (23 pemakaian) juga sudah memakainya. Sisa: uji manual di HP (fokus/Escape/scroll lock, keyboard layar iOS), lalu Tahap B. Inventaris awal (sebelum langkah 7):
- `features/ui.jsx` `Sheet` (portal, z-50, `role=dialog`; TANPA Escape, focus trap, restore fokus, scroll lock)
- `ewallet/parts.jsx` ±162 (z-40, `role=dialog`; sama, tanpa Escape/trap)
- `features/WorkspaceSwitcher.jsx` ±88 (z-50; sama)
- `features/SearchModal.jsx` (z-60; sudah ada Escape saja)
- `features/LockScreen.jsx` dan 2 overlay `fixed inset-0` di `App.jsx`
- `features/dialog.jsx` (baru, z-70; ada Escape, belum ada focus trap)
Rencana: satu hook `useDialogBehavior({open,onClose,ref})` (Escape, focus trap, restore fokus, scroll lock, `aria-labelledby`) dipakai semua; lalu tes logika murni untuk bagian yang bisa diuji tanpa DOM. Pertahankan urutan z-index (dialog > sheet).
**Tahap B — SELESAI sebagian (langkah 8, lihat CHANGELOG):** deteksi konflik multi-perangkat + dialog pilihan, timeout/retry, galat jaringan vs izin, validasi id. BELUM diuji di perangkat nyata (butuh 2 perangkat/2 tab dengan akun Google yang sama: ubah data di A tanpa sinkron, ubah di B, lalu lihat dialog "Data di Drive lebih baru"). Sisa Tahap B SELESAI di v10 (lihat di atas; tinggal uji perangkat nyata).
**Keamanan & batas (jujur, untuk Tahap C):** (1) Cadangan di Drive berupa JSON polos (enkripsi hanya untuk ekspor manual) — opsi enkripsi Drive belum ada. (2) Token akses Google (1 jam) disimpan di `localStorage` (`lifeos:drive_token`); aman selama tak ada XSS (tidak ditemukan sink HTML), tapi tetap sisi-klien. (3) "Login Google" = identitas sisi-klien; TIDAK ada server yang memverifikasi, jadi tidak boleh dipakai untuk menggerbang fitur berbayar atau peran admin. (4) Tanpa server tidak ada refresh token: cadangan otomatis hanya jalan saat aplikasi aktif. (5) `CLIENT_ID` Google bersifat publik (wajar); pastikan "Authorized JavaScript origins" di Google Cloud hanya domain GitHub Pages sendiri.
**Tahap C —** kesiapan jual: kebijakan privasi akurat, batas keamanan localStorage (README sudah menyinggung), perpindahan perangkat.
**Tahap D —** CSP (JANGAN ditulis buta: Google GSI/Drive, Tesseract memuat worker/wasm/bahasa dari CDN, `api.anthropic.com` via worker) — uji dulu di browser.
**Tahap E —** UX/responsif/a11y lanjutan sesuai ROADMAP (Prioritas 4–10).
**Keputusan admin:** peran/izin (Owner/Admin/Manager/User/Viewer) TIDAK boleh hanya di frontend; butuh backend (auth server + otorisasi sisi server). Jangan buat simulasi keamanan menyesatkan. Aplikasi ini local-first; jelaskan batasnya.

## Catatan bug/risiko terbuka
- `App.jsx` 11,6 ribu baris (pecah bertahap, ROADMAP #6).
- Ikon lucide `PackagePlus, PackageX, Landmark, ClipboardCheck, Settings2, UserPlus` belum diverifikasi di build asli (CI akan menunjukkan).
- Skor audit awal (indikatif, bukan terukur): UX 58, UI 58, Usability 55, Responsive 50, A11y 55, Security 38, Completeness 60. Jangan beri skor baru tanpa bukti uji.

---

# HANDOFF — LIFE OS (update 28 Nov 2026, v7: Akun Ganda Pribadi/Bisnis + fitur bisnis lanjutan)

## Yang berubah di v7
**Akar masalah "pilih Pribadi/Bisnis hasilnya sama":** akun Google yang sudah punya data langsung membuka data lama (`existing || create...`), sehingga pilihan tipe di registrasi diabaikan; baris "Tipe pencatatan" di Profil juga hanya membalik label tanpa data baru. Sekarang satu login Google = beberapa **ruang kerja** (akun Pribadi / Bisnis), tiap ruang kerja punya data sendiri.

### Ruang kerja ganda
- `features/workspaces.js` — logika murni: kunci (`g_<sub>` = utama, `g_<sub>~<id>` = lainnya), registry lokal (`lifeos:wslist:<base>`), `pickWorkspace` (pilih/buat ruang kerja sesuai tipe), `mergeRegistry`.
- `driveSync.js` — file Drive per ruang kerja: utama `life-os-backup.json` (kompatibel data lama), lainnya `life-os-backup-<id>.json`. `listCloudWorkspaces()` memulihkan daftar akun di perangkat baru. `setActiveWs()` untuk fitur yang tak membawa id (cadangan otomatis).
- `features/WorkspaceSwitcher.jsx` — `WorkspaceChip` (Beranda pribadi), `WorkspaceSheet` (daftar akun + tambah akun baru).
- `App.jsx` — `handleOnboardGoogle` (pilih tipe → buka akun bertipe itu atau buat baru), `switchWorkspace`, `createWorkspace`, logout membersihkan salinan lokal semua akun yang sudah tersinkron. `currentUser` kini punya `baseKey` & `wsId`.
- Titik masuk "Beralih akun": chip di Beranda Pribadi, tombol "Beralih" di header Bisnis, kartu di atas Menu, baris di Profil, chip di header desktop.
- Aturan beralih: akun lama dikirim ke Drive dulu; bila salinan lokal akun tujuan punya perubahan belum terkirim, salinan lokal dipakai (tidak ditimpa cloud).

### Fitur bisnis baru
- **Penjualan kredit (Bon):** di Kasir pilih "Bon (bayar nanti)" (nama pelanggan wajib). Pendapatan diakui saat bon dibuat (Dr Piutang / Cr Penjualan), masuk modul Utang sebagai piutang (`debts[].saleId`). Tombol "Terima" di Utang/Piutang mencatat transaksi `biz:'ar_collect'` (Dr Kas / Cr Piutang). Bon yang sudah dibayar tidak bisa di-void.
- **Aset tetap & penyusutan** (`BizAssets.jsx`, `data.assets[]`): garis lurus per bulan, nilai sisa, tanah tidak disusutkan, beli dari kas (`biz:'asset_buy'`, kategori "Pembelian Aset Tetap") atau aset lama/modal. Masuk Laba Rugi (Beban Penyusutan) dan Neraca (Aset Tetap − Akumulasi Penyusutan).
- **Laporan Arus Kas** (metode langsung) di tab Laporan: kas awal, operasi masuk/keluar, investasi, kas akhir (cocok dengan saldo kas Neraca).
- Diuji dengan skenario: Neraca Saldo & Neraca seimbang, piutang = bon − pembayaran, kas akhir Arus Kas = saldo kas Neraca.

### Belum diuji / ide lanjut
- BELUM dijalankan di browser/HP (hanya bundling esbuild + uji logika murni). Uji alur: daftar Pribadi → Beralih → tambah Bisnis → keluar → masuk lagi di perangkat lain.
- Hapus/ganti nama akun dari daftar (file Drive akun yang dihapus belum ikut dihapus).
- Bon: cicilan sebagian (tombol Terima saat ini melunasi penuh), PPN keluaran/masukan terpisah, barcode, struk Bluetooth, multi-kasir.
- Jalur masuk email lama (legacy) tidak punya pilihan tipe; akun tambahan tetap bisa dibuat lewat "Beralih akun".

---


## Status
Alur registrasi 3 langkah (v5) + **Mode Bisnis lengkap (v6)**. Lolos bundling esbuild penuh; mesin akuntansi diuji dengan skenario contoh (Neraca Saldo & Neraca seimbang, nilai persediaan jurnal = nilai stok fisik). BELUM diuji di HP/browser.

## Cara mode bisnis aktif
`data.profile.ledgerType === 'business'` (dipilih saat registrasi, bisa diganti di Profil → "Tipe pencatatan").
Efeknya: Beranda = ringkasan bisnis, tombol bawah "Dompet" -> "Kasir", Menu punya grup "Bisnis" di paling atas.

## File baru (src/business/)
- `bizLogic.js` — logika murni: `buildLedger` (jurnal double-entry otomatis dari transaksi + penjualan + stok + gaji + utang/piutang), `incomeStatement`, `trialBalance`, `balanceSheet`, `salesSummary`, `calcPayslip`, teks struk/slip, CSV.
- `BusinessView.jsx` — hub (header, pill navigasi, Ringkasan/BizHome).
- `BizPOS.jsx` — Kasir: grid produk, item bebas, keranjang, diskon Rp/%, pajak, pelanggan, metode bayar -> akun, kembalian, struk (bagikan), riwayat, batalkan (void), pengaturan struk/pajak/metode.
- `BizStock.jsx` — produk CRUD, stok awal, beli stok (harga rata-rata tertimbang), stok opname, stok menipis.
- `BizPayroll.jsx` — karyawan (bulanan/harian), hitung gaji (lembur, bonus, potongan %, kasbon), bayar + slip gaji, setor potongan BPJS/pajak.
- `BizReports.jsx` — Laba Rugi, Neraca Saldo, Neraca, Penjualan; periode bulanan/tahunan/kustom; bagikan teks & CSV.
- `bizUi.jsx` — helper (shareText, Stat, Row).

## File berubah
- `App.jsx`: import BusinessView; `createWorkspaceFromSetup` (bisnis: akun "Kas Usaha", kategori bisnis, `pos`, array kosong); `renderBiz`, `bizMode`, case `biz_pos|biz_stock|biz_payroll|biz_reports`; `ownHeader`/`PRIMARY_TABS`; reset data mempertahankan tipe.
- `ewallet/parts.jsx` (BottomNav & MenuSheet menerima `bizMode`), `ewallet/services.js` (`BIZ_GROUP`), `ewallet/ProfileView.jsx` (baris ganti tipe).

## Model data tambahan (di dalam `data`, ikut tersinkron ke Drive)
`products[]`, `sales[]`, `employees[]`, `payrolls[]`, `stockMoves[]`, `pos{}`. Transaksi bisnis diberi `biz: 'sale'|'stock_buy'|'payroll'|'remit'`.

## Aturan akuntansi (penting)
- Penjualan kasir = transaksi income kategori "Penjualan" + HPP dari `sales.items.cost` (hanya barang `tracked`).
- Beli stok lewat menu Produk = **persediaan (aset)**; baru jadi HPP saat terjual. Kategori manual "Pembelian Stok" = langsung HPP (pembelian).
- Gaji: beban = gaji kotor; kas keluar = bersih; potongan masuk "Utang Potongan Gaji" sampai disetor (kategori "Setoran Potongan Gaji").
- Piutang/utang diambil dari modul Utang (saldo berjalan) dan diimbangi ke Modal.
- Menghapus transaksi penjualan dari Aktivitas tidak mengembalikan stok; pakai "Batalkan penjualan" di Kasir.

## Belum dibuat / ide lanjut
- Penjualan kredit (bon pelanggan) otomatis jadi piutang.
- Aset tetap & penyusutan, arus kas (cash flow), PPN keluaran/masukan terpisah.
- Barcode scan di kasir, cetak struk Bluetooth (ESC/POS), multi-outlet/kasir.
- Sidebar desktop belum memuat menu bisnis (mobile via Menu sudah).
- Enkripsi data-at-rest (teks privasi hanya klaim "terenkripsi saat dikirim/HTTPS").
- Ikon lucide baru (PackagePlus, PackageX, Landmark, ClipboardCheck, Settings2, UserPlus) belum diverifikasi di build asli.

## v7.1 (v8 zip) — Kasir & manajemen akun
- **Kasir (`business/BizPOS.jsx`)**: bar keranjang dirender lewat `createPortal` ke `document.body` (induk ber-`transform` membuat `fixed` salah acuan) dan disembunyikan saat lembar Pembayaran terbuka; qty bisa diketik (`QtyInput`, dibatasi stok, minimal 1); toolbar seragam 44px; kartu produk `min-h-[96px]` dengan badge di dalam kartu.
- **Logika kasir murni** di `business/bizLogic.js`: `applySale`, `applyVoid`, `voidBlocked`, `clampQty` (diuji, lihat `tests/t_v71.mjs`).
- **Tombol beralih akun** sama di Pribadi & Bisnis: header Bisnis memakai `WorkspaceChip`.
- **Hapus akun**: ikon tempat sampah per akun di lembar Beralih Akun + baris "Hapus akun ini" di Profil; konfirmasi mengetik `hapus akun` (`matchesPhrase`). Urutan: hapus file Drive dulu (`deleteCloudWorkspace`; gagal → batal, tidak ada yang hilang) → salinan lokal → registry. Akun aktif dihapus → buka akun lain lewat `switchWorkspace(id, { skipPush, force })` (agar data lama tidak terkirim ulang ke Drive); akun terakhir → keluar (`planDelete`).
- Uji: `node tests/t_v71.mjs` (10 uji). Bundling: `esbuild src/main.jsx --bundle --packages=external --format=esm --loader:.js=jsx --outfile=/tmp/x.js`.
- Catatan: kode v7.1 sempat hilang dari sesi sebelumnya (zip v7 tidak memuatnya) sehingga ditulis ulang dari catatan; BELUM diuji di browser/HP.


## Audit & hardening (28 Nov 2026)
- `App.jsx`: hash kata sandi lokal baru menggunakan PBKDF2-SHA-256 (310.000 iterasi, salt acak 16 byte). Login akun lama tetap kompatibel dan migrasi verifier legacy dilakukan setelah autentikasi berhasil.
- Verifikasi kata sandi untuk kunci aplikasi menggunakan fungsi verifier asynchronous.
- Registrasi lokal dibatalkan dengan pesan yang jelas bila Web Crypto tidak tersedia; penyimpanan akun/workspace dibersihkan jika proses simpan gagal.
- `index.css`: baseline focus-visible, reduced-motion, safe-area utilities, ukuran form mobile, dan touch handling.
- `README.md`: keterbatasan keamanan localStorage dan backup cloud dijelaskan secara eksplisit.
- `AUDIT_REPORT.md`: cakupan, temuan, skor sementara dan status pengujian.
- Validasi: 10/10 tes `t_v71`, pemeriksaan sintaks seluruh 50 file `.js/.jsx`, dan uji PBKDF2 terisolasi lulus. Build belum dapat dijalankan karena dependency Vite tidak tersedia di lingkungan audit. Tidak ada uji browser/HP.

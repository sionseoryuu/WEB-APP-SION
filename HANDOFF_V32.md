# HANDOFF v32 — Fitur HPP Produksi (BBB + BTKL + BOP) (BACA INI DULU)

> Baca juga `HANDOFF.md` (konteks pemilik, bloker rilis) dan `docs/history/HANDOFF_V31.md` (tampilan desktop/mobile).

## Yang ditambahkan
Tab **HPP** di Mode Bisnis (urutan: Ringkasan, Kasir, Produk, **HPP**, Gaji, Aset, Laporan; juga di Menu → Bisnis).

**Rumus:** HPP Produksi = BBB + BTKL + BOP; HPP per unit = total ÷ jumlah hasil produksi.
- Setiap komponen = daftar baris `{ name, qty, price }`, subtotal = qty × price. Biaya tetap (listrik, gas) → qty = 1.
- BBB: bahan (jumlah × harga/satuan). BTKL: upah langsung (jam/hari × tarif). BOP: biaya tidak langsung (gas, listrik, kemasan, penyusutan alat, sewa).
- Turunan yang dihitung: biaya prima (BBB+BTKL), biaya konversi (BTKL+BOP), porsi % tiap komponen.
- Saran harga jual: `margin` (harga = HPP ÷ (1−m), m < 100%) atau `markup` (harga = HPP × (1+m)). Laba/unit ditampilkan bila perhitungan ditautkan ke produk.
- Tombol "Terapkan ke harga modal produk": menyalin HPP/unit (dibulatkan) ke `product.cost` setelah konfirmasi. Sama dengan mengubah "Harga modal" manual di Produk; hanya memengaruhi penjualan berikutnya.

**Catatan istilah:** di aplikasi ini "HPP" di Kasir/Laba Rugi = Harga Pokok *Penjualan* (COGS, dari `product.cost`). Fitur baru menghitung Harga Pokok *Produksi* (COGM) yang menjadi sumber `product.cost`. Label UI memakai "HPP (BBB + BTKL + BOP)"; versi Inggris "COGM".

## Data
- Kunci baru `data.hppRecords: [{ id, name, productId, outputQty, outputUnit, materials[], labor[], overhead[], marginMode, marginPct, date }]`. Tidak ada migrasi: kode memakai `hppRecords(data)` yang aman bila kunci tidak ada.
- Disimpan bersama data workspace (tidak ada whitelist kunci di storage/Drive yang ditemukan); `restoreGuard.js` kini ikut menghitung `hppRecords` pada ringkasan restore.
- BELUM dibuat: jurnal produksi (Persediaan Bahan → Barang Dalam Proses → Barang Jadi), pemakaian stok bahan baku, dan penambahan stok barang jadi otomatis. Itu perubahan akuntansi tersendiri; saat ini laporan tidak berubah oleh fitur ini.

## File
Baru: `src/business/domain/hpp.js`, `src/business/BizHpp.jsx`, `tests/t_hpp.mjs`, `HANDOFF_V32.md`.
Diubah: `src/business/bizLogic.js` (export fasad), `src/business/BusinessView.jsx` (tab + render), `src/App.jsx` (case `biz_hpp`, `ownHeader`), `src/ewallet/services.js` (Menu), `src/features/restoreGuard.js`, `tests/t_v28.mjs` (daftar domain + `hpp`), `CHANGELOG.md`, `HANDOFF.md`, `README.md`.
Dipindah: `HANDOFF_V31.md` → `docs/history/`.

## Status verifikasi
- `npm test` → **27/27 suite lulus** (`t_hpp.mjs`: 8 uji — rumus, pembulatan/NaN, saran harga, data lama, keterpasangan).
- esbuild bundel: bersih (0 galat/peringatan).
- Render SSR (react-dom/server, ikon lucide di-stub) daftar HPP: angka benar (contoh BBB 24.000 + BTKL 45.000 + BOP 20.000 = 89.000; 10 pcs → 8.900/pcs), keadaan kosong, dan mode sembunyikan saldo.
- **BELUM diverifikasi:** form (Sheet) saat dibuka dan diketik, tampilan di HP/desktop, `vite build` di CI, Playwright/axe/Lighthouse.

## Cek di HP setelah deploy
1. Mode Bisnis → tab HPP → Hitung HPP Baru. Isi nama, hasil produksi, beberapa baris BBB/BTKL/BOP; pastikan total dan HPP/unit berubah langsung.
2. Layar 320–390px: baris biaya tidak meluap, tombol hapus 44px, sheet bisa digulir sampai tombol Simpan.
3. Tautkan ke produk → Simpan → "Terapkan ke harga modal produk" → cek Produk (harga modal berubah).
4. Edit & hapus perhitungan; coba hasil produksi 0 (pesan peringatan, tombol Simpan nonaktif) dan margin ≥ 100%.
5. Backup → restore: `hppRecords` ikut kembali.

## Ide lanjutan (urut saran)
1. Tombol "Produksi": kurangi stok bahan baku dan tambah stok produk jadi sesuai hasil produksi.
2. Jurnal produksi di `accounting.js` + uji keseimbangan (`t_accounting`).
3. Ekspor perhitungan HPP ke PDF/Excel/bagikan teks (`shareText` di `bizUi.jsx`).
4. BOP dialokasikan per jam kerja/mesin (tarif BOP) bila pemilik butuh.
5. Tampilkan HPP di Laporan bila jurnal produksi sudah ada.

## v32.1 — Perbaikan dari screenshot HP (form Ubah Produk)
- **Switch "Lacak stok" tampak seperti lingkaran besar**: aturan mobile `button { min-height: 44px }` di `index.css` melarutkan tombol `w-11 h-6` jadi 44×44. `ToggleRow` (`ui.jsx`) kini memisahkan area sentuh (`w-14 h-11`) dari gambar trek (`w-11 h-6` di `<span>` dalam). Berlaku untuk semua switch (Karyawan aktif, Notifikasi, Keamanan).
- **Tombol Hapus "tidak berbuat apa-apa"**: dialog konfirmasi (`ConfirmDialog` di `App.jsx`) dirender di pohon aplikasi dengan `z-50`, sedangkan `Sheet` di-portal ke `<body>` — sehingga Sheet menutupi dialog. `Modal` kini punya prop `onTop` (portal + `z-[70]`), dipakai `ConfirmDialog`.
- **Logika hapus produk**: perhitungan HPP yang tertaut (`hppRecords[].productId`) kini dilepas (`productId: ''`) agar tidak menunjuk produk yang sudah hilang; pesan konfirmasi menyebut jumlahnya; ada notifikasi "Produk dihapus".
- Tes baru `tests/t_v32b.mjs`. `npm test` 28/28, esbuild bersih. Belum diverifikasi di perangkat/`vite build`.

## v32.2 — Semua switch jadi satu komponen
- Masih ada 3 switch buatan sendiri dengan pola lama (`ewallet/parts.jsx` → "Sembunyikan saldo" & "Atur tampilan beranda", `DriveBackup.jsx` → cadangan otomatis) yang tampil sebagai lingkaran di HP. Kini semuanya memakai `Switch` dari `features/ui.jsx` (`parts.jsx` me-re-export). `t_v32b` menjaga agar tidak ada `role="switch"` buatan sendiri.
- Input form HPP: diuji di Chromium headless (emulasi HP, ketuk + ketik) pada `BizHpp` terpisah → semua kolom bisa diketik. Keluhan "tidak bisa diketik" di aplikasi nyata BELUM direproduksi; butuh detail dari pemilik.

## v32.3 — Hapus kembali setelah refresh = "Gagal menyimpan" (kuota penyimpanan penuh)
- Gejala dari pemilik (akun Google): data yang dihapus muncul lagi setelah refresh, header menampilkan "Gagal menyimpan".
- Penyebab: tiap perubahan menulis DUA salinan penuh ke `localStorage` (`lifeos:workspace:v1` + `lifeos:ws:<kunci>`), plus salinan pengaman `prerestore`/`predrive`. Saat kuota penuh, `setItem` melempar galat dan tidak ada yang tersimpan → refresh memuat salinan lama. Ukuran data pemilik sebenarnya BELUM terukur; toast baru menampilkan 3 kunci terbesar.
- Perbaikan (`src/features/persist.js`, dipakai `App.jsx`): satu salinan penuh per akun (kunci utama kini hanya penunjuk pengguna); saat kuota penuh → kecilkan salinan lama lalu buang `prerestore`/`predrive` lalu coba lagi; bila tetap gagal, toast menjelaskan penyebab + pemakaian. Format lama tetap dibaca (`pickInitialData`).
- Tes: `tests/t_persist.mjs` (14 pemeriksaan, kuota palsu). Belum diverifikasi di perangkat nyata.

## v32.4 — Refresh melempar balik dari Pribadi ke Bisnis
- Penyebab: akun aktif disimpan di `lifeos:workspace:v1` (`user.workspaceKey`) yang sebelumnya baru ditulis SETELAH data berhasil tersimpan. Saat simpan gagal (kuota penuh), penunjuk tidak diperbarui → refresh kembali ke akun lama (Bisnis).
- Perbaikan (`persist.js`): penunjuk akun aktif kini SELALU ditulis (kecil), walau data gagal; bila salinan akun belum ada, data ikut disimpan di kunci utama sebagai cadangan. Tes: `t_persist.mjs` kasus 9 (17 pemeriksaan).
- Belum diverifikasi di perangkat. Bila "Gagal menyimpan" masih muncul, itu akar masalahnya (lihat v32.3).

## v32.5 — Kejelasan saran harga jual (Markup vs Margin)
- Rumus tidak berubah (benar): markup `HPP × (1+m)`, margin `HPP ÷ (1−m)`, margin ≥100% tidak terdefinisi. Pemilik bingung karena mode bawaan Margin (50% margin dari HPP 3.000 = 6.000, laba = 50% harga) dikira markup (50% markup = 4.500).
- UI: mode bawaan form baru = Markup; label "Markup (% dari HPP)" / "Margin (% dari harga jual)"; baris rumus; Laba/unit dan Markup·Margin aktual; pesan margin ≥100% kini menjelaskan alasan + saran pakai Markup. Terverifikasi render di Chromium headless (harness).

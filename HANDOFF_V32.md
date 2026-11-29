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

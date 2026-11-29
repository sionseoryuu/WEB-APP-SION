# HANDOFF v31 — Rapikan Tampilan Desktop & Mobile (BACA INI DULU)

> Ditulis agar sesi/asisten berikutnya bisa lanjut tanpa riwayat percakapan. Baca juga `HANDOFF.md` (konteks pemilik, bloker rilis) dan `docs/history/HANDOFF_V30.md` (Drive).

## Konteks pemilik & cara kerja (ringkas dari HANDOFF.md)
- Pemilik bekerja dari HP: upload zip lewat **Zip2Git** ke repo `sionseoryuu/WEB-APP-SION` (GitHub Pages). `vite build` hanya terverifikasi lewat **GitHub Actions (`ci.yml`)**.
- Lingkungan asisten: tanpa jaringan, tanpa `node_modules`, tanpa Vite. Ada Chromium di `/opt/pw-browsers`, tetapi `lucide-react`/`recharts` tidak terpasang, jadi aplikasi utuh tidak bisa dirender di sini.
- Cek sintaks bundel: `/opt/npm-tools/node_modules/.bin/esbuild src/main.jsx --bundle --packages=external --format=esm --loader:.js=jsx --outfile=/tmp/x.js`
- Aturan jujur: jangan klaim lulus untuk hal yang tidak diuji (browser, vite build, OAuth/Drive, APK). Jangan beri skor UX baru tanpa pengukuran.
- Pemilik meminta **file MD handoff di setiap akhir langkah** agar konteks bisa dilanjutkan.

## Yang diubah di v31 (hanya tampilan; skema data, storage key, rute, dan Drive tidak disentuh)
**Mobile (<640px)**
- Header global (halaman tanpa header sendiri) sebelumnya memuat sampai 7 kontrol di layar 320–390px. Sekarang yang tampil: Kembali, judul, Cari, Sembunyikan saldo, Catat (+). Briefing, Bahasa, Pengaturan, dan Scan disembunyikan di mobile; semuanya masih bisa diakses: Briefing/Scan/Cari di Menu → Aksi Cepat, Bahasa di Profil, Profil di navigasi bawah.
- Tombol ikon header menjadi kotak 44px (`.life-header-icon`), bukan persegi panjang tinggi akibat `button{min-height:44px}` global.
- Orb blur latar (`ParallaxLayer`) disembunyikan di bawah `md` (berat untuk GPU HP).
- Shell memakai `min-h-dvh` (selain `min-h-screen` sebagai cadangan) agar tidak melompat saat bilah alamat browser mobile bergerak.

**Desktop (≥1024px)**
- Beranda (`HomeView`) kini dua kolom (`.life-home-grid`): kartu saldo, aksi cepat, pintasan, aktivitas memenuhi lebar; grafik 7 hari dan kategori teratas berdampingan (`.life-half`). Lebar maks: `max-w-xl` → `md:max-w-2xl` → `lg:max-w-5xl`.
- Header desktop tidak lagi berpotensi meluap di 1024–1280px: padding `sm:px-6 xl:px-8`, chip workspace `lg:max-w-[140px] xl:max-w-[200px]`, label tombol Scan hanya di `xl`.

**Penyebab akar yang ditemukan**
- `.life-page` (v16) memiliki `max-width:80rem` dan, karena berada setelah `@tailwind utilities`, menimpa `max-w-xl`/`lg:max-w-3xl` di Beranda. Sekarang `:where(.life-page)` (spesifisitas 0), sehingga kelas Tailwind per halaman berlaku. Ini analisis cascade dari source, bukan hasil render.

**Perbaikan build CI (dipicu GitHub Actions merah di commit 0e85918: CI #6, Build APK #14, Deploy Pages #29, juga job lighthouse)**
- Foto log CI menunjukkan `npm run build` (Vite) gagal; baris galat persisnya belum terlihat oleh asisten. Dua cacat yang pasti membuat build Rollup menolak ditemukan dan diperbaiki:
  1. `src/features/dataModel.js` tidak punya satu pun `export`, padahal `App.jsx` mengimpor `effectiveBudgets`, `createInitialState`, `createEmptyState`, `createWorkspaceFromSetup`. Kini keempatnya `export`. (Test lama hanya mencocokkan teks, jadi tidak menangkapnya.)
  2. Ekspor `rp` ganda (lihat bawah).
- Peringatan `case 'overview'` ganda dihapus: klausa kedua (render `DashboardView` lama) tidak pernah dijalankan. Komponen `DashboardView` masih ada di `App.jsx` tetapi tidak terpakai (aman dihapus nanti).
- `tests/t_v31.mjs` kini memeriksa SEMUA impor bernama modul relatif terhadap ekspor targetnya, serta case ganda. Terbukti mendeteksi kasus dataModel saat ekspor dicabut.
- Bundel esbuild: 0 galat, 0 peringatan.
- BELUM terbukti: bahwa dua cacat di atas satu-satunya penyebab. Jika CI masih merah, kirim teks galat dari Annotations / log `Run npm run build`.
- Job `lighthouse` punya syarat aksesibilitas ≥ 90; jika build sudah hijau dan job ini masih merah, cek `lighthouse-report` / Summary. Tidak bisa dinilai dari sini.

**Perbaikan terkait (bukan tampilan)**
- `src/business/domain/text.js` dan `common.js` sama-sama mengekspor `rp` → `bizLogic.js` (`export *`) menghasilkan impor ambigu; esbuild menolak (5 galat, sudah ada sejak v28 di zip v30). `text.js` kini mengimpor `rp` dari `common.js`. API publik `bizLogic` tidak berubah. Vite/Rollup kemungkinan hanya memberi peringatan, tetapi ini rapuh.

## v31.1 — Perbaikan dari screenshot HP nyata (Mode Bisnis)
Build sudah hijau di CI setelah perbaikan ekspor. Dari screenshot Beranda Bisnis di HP:
- **Teks "Tersimpan di perangkat ini" tertimpa chip workspace** → penyebab: `inline-flex` + `truncate` pada baris status (nowrap, tidak bisa dipotong) di samping chip. Kini baris status `flex` dengan `<span class="truncate">` di dalamnya.
- **Nama toko tampil dua kali** (judul + chip) → di mobile chip jadi ikon + panah saja (`labelClassName="hidden sm:inline"`); nama akun tetap ada di `aria-label`/`title`. Di ≥640px nama tampil lagi; di ≥1024px chip & tombol mata di header halaman disembunyikan karena header global desktop sudah memilikinya.
- **Tab Ringkasan/Kasir/Produk/Gaji/Aset/Laporan**: tab aktif yang di luar layar (mis. Laporan) kini digulirkan ke tengah; ditambah scroll-snap.
- **Label "Utang/Piutang"** diberi titik putus (zero-width space) agar membungkus rapi di layar sempit, bukan meluap ke kolom sebelah.
- **Label "MENU"** di navigasi bawah naik ±6px agar sejajar dengan label Beranda/Aktivitas/Kasir/Profil (selisih diukur dari screenshot; belum dicek ulang di perangkat).
- Test penjaga: tidak boleh ada `inline-flex` + `truncate` pada elemen yang sama di seluruh `src` (tes `t_v31`).
- Belum dicek: halaman Aktivitas, Profil, Kasir, Produk, Gaji, Aset, Laporan, dan semua modul Menu di HP. Kirim screenshot bila ada yang masih menabrak/tidak rapi.

## Status verifikasi
- `npm test` → **26/26 suite lulus** (25 lama + `tests/t_v31.mjs`, 22 pemeriksaan).
- Bundel esbuild: **bersih** (sebelumnya 5 galat `rp` + 5 peringatan: 4 impor tanpa ekspor, 1 case ganda).
- **BELUM diverifikasi:** render di browser/HP, `vite build`, Playwright/axe, Lighthouse. Perubahan layout di atas murni dari pembacaan kode dan kelas Tailwind 3.4.

## Cara memverifikasi (di CI / HP)
1. Push → pastikan job build + test hijau.
2. Buka Beranda di lebar 320, 360, 390, 768, 1024, 1280, 1440. Cek: header tidak meluap; tidak ada scroll horizontal; Beranda dua kolom hanya di ≥1024.
3. Di mobile, buka halaman non-Beranda (mis. Anggaran): header hanya Kembali/judul/Cari/Mask/+.
4. Uji akses ke Briefing, Scan, Bahasa, Profil dari Menu/Profil.
5. Jika grafik 7 hari & kategori teratas tampak tidak sejajar tingginya, atur `align-items` di `.life-home-grid` (sekarang `stretch`).

## Pembersihan repo (v31.1)
- Dihapus: `DashboardView` (463 baris, tidak terjangkau sejak `case 'overview'` ganda) dan `MotionReveal` (yatim setelahnya) dari `App.jsx`; `BUILD_STATUS.md` (usang: menyebut install npm timeout, padahal CI kini membangun).
- Dipindah ke `docs/history/`: `HANDOFF_V24`–`V30` dan catatan fitur `V24_`–`V30_*.md`. Di akar tinggal `HANDOFF.md` (konteks pemilik) + `HANDOFF_V31.md` (terbaru).
- Dibiarkan sengaja: `src/features/migrations.js` + test-nya (tidak dipakai aplikasi; dicatat di CHANGELOG V2, tunggu keputusan pemilik), `docs/SECURITY_REPORT.md` & `docs/QA_V21.md` (dibaca test), 37 ekspor kecil yang hanya dipakai internal modulnya (tidak berbahaya).
- Impor ikon lucide yang kini tak terpakai di `App.jsx` belum dibersihkan (tree-shaking membuangnya di build; kosmetik saja).

## Risiko terbuka / backlog (urut saran)
1. Halaman `ActivityView`, `ProfileView`, `BusinessView` masih `max-w-xl lg:max-w-3xl` (kolom sempit di desktop). Belum diubah karena butuh lihat render; kandidat `lg:max-w-4xl` + grid dua kolom untuk Bisnis.
2. `ParallaxLayer` menjalankan `requestAnimationFrame` + 3× `getComputedStyle` per frame, juga saat disembunyikan CSS. Sebaiknya jangan dirender sama sekali di layar kecil / `prefers-reduced-motion`.
3. Modul-modul lama (kisi 4 kolom di `App.jsx`, baris ~3009–4483) belum dicek di 320–375px.
4. Item terbuka dari audit lama: enkripsi lokal/backup Drive, role server-side, E2E nyata (lihat `HANDOFF.md`, `docs/FINAL_INDEPENDENT_UX_UI_REVIEW.md`).
5. Menu padat (temuan #10 audit) — perlu uji perangkat.

## File berubah
`src/index.css`, `src/App.jsx` (header + shell), `src/ewallet/HomeView.jsx`, `src/ewallet/parts.jsx`, `src/business/BusinessView.jsx`, `src/features/WorkspaceSwitcher.jsx`, `src/features/dataModel.js`, `src/business/domain/text.js`, `tests/t_v31.mjs`, `CHANGELOG.md`, `HANDOFF.md` (pointer), `HANDOFF_V31.md`.

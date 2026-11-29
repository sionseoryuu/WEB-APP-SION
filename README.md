# LIFE OS — Personal Life & Wealth (All-in-One)

Satu aplikasi untuk semua kebutuhan: keuangan (dompet, anggaran, tabungan, investasi, langganan, utang), waktu (planner, tugas, kalender), pengembangan diri (kebiasaan, tujuan, relasi, catatan, belanja) dan laporan. Data tersimpan di perangkat; cadangan opsional ke Google Drive. Kebijakan privasi: `PRIVACY.md` (dibuat dari `src/features/privacyText.js` dengan `node scripts/gen-privacy.mjs`).

## Navigasi
Bawah: **Beranda · Aktivitas · [MENU] · Dompet · Profil**. Tombol **Menu** di tengah membuka lembar berisi aksi cepat (Catat, Scan QRIS/Struk, Split Bill, Bagi Gaji, Briefing) dan semua modul.

## Akun Pribadi & Bisnis (satu login Google)
Satu akun Google bisa punya beberapa akun terpisah: **Pribadi** dan **Bisnis** (bahkan lebih dari satu usaha). Ketuk nama akun di Beranda (atau tombol *Beralih*) untuk berpindah; tambah akun baru dari lembar yang sama. Tiap akun tersimpan di file Drive sendiri. Akun Bisnis berisi Kasir (termasuk bon), Produk & Stok, Gaji, Aset Tetap & penyusutan, serta Laba Rugi, Arus Kas, Neraca Saldo, dan Neraca.

## Jadi APK (Android)
1. Buat repo GitHub, push semua isi folder ini ke branch `main`.
2. Tab **Actions → Build APK** jalan otomatis (atau *Run workflow*).
3. Unduh `life-os-apk` dari hasil run → ekstrak → `app-debug.apk` → pasang di HP (izinkan "sumber tidak dikenal").

Atau lokal (butuh Node 20, JDK 17, Android SDK): `npm install && npm run build && bash scripts/prepare-android.sh && cd android && ./gradlew assembleDebug`.

## Jalankan sebagai web
`npm install && npm run dev` (Node 20, lihat `.nvmrc`). Salin `.env.example` menjadi `.env.local` bila perlu variabel di bawah.

## Perintah
| Perintah | Fungsi |
|---|---|
| `npm run dev` / `build` / `preview` | Server pengembangan / build produksi / pratinjau build |
| `npm test` | Semua uji logika (`tests/*.mjs`), ringkasan per suite |
| `npm run gen:privacy` | Membuat ulang `PRIVACY.md` dari `src/features/privacyText.js` |

## Struktur folder
`src/` aplikasi (`App.jsx` shell + modul; `features/`, `ewallet/`, `business/`) · `tests/` uji · `scripts/` skrip bantu · `worker/` Cloudflare Worker (AI struk) · `public/` PWA (manifest, service worker, ikon) · `docs/` laporan & arsip · `.github/workflows/` CI (uji + build + Lighthouse) dan build APK.

## Opsional (variabel build)
- `VITE_GOOGLE_CLIENT_ID` — ID klien OAuth Google untuk "Masuk dengan Google" dan sinkron ke Google Drive pengguna.
- `VITE_AI_API` — scan struk dengan AI, lihat `AI_SETUP.md`.
- `VITE_PRIVACY_CONTACT` — nama/kontak penyelenggara untuk halaman Kebijakan Privasi (wajib diisi sebelum rilis publik).
Tanpa ini semuanya tetap jalan penuh secara lokal.


## Masuk dengan Google & sinkron cloud

Tidak ada token/kode admin. Siapa pun bisa masuk dengan akun Google-nya; data tiap orang disimpan di
**Google Drive miliknya sendiri** (file `life-os-backup.json`, scope `drive.file`) dan disinkronkan
otomatis antar perangkat. Tanpa server dan tanpa database bersama.

Agar semua orang bisa memakainya (bukan hanya Anda):
1. Google Cloud Console → buat project → **APIs & Services → Library → aktifkan Google Drive API**.
2. **OAuth consent screen**: tipe External, isi nama app & email. Scope yang dipakai (`drive.file`, `openid`,
   `email`, `profile`) tergolong non-sensitif. Ubah status dari *Testing* ke **In production**; bila tidak,
   hanya "test user" yang boleh masuk.
3. **Credentials → Create OAuth client ID → Web application**. Tambahkan *Authorized JavaScript origins*:
   alamat situs Anda (mis. `https://namaanda.github.io`) dan `http://localhost:5173` untuk uji coba.
4. Isi `VITE_GOOGLE_CLIENT_ID` (variabel repo GitHub atau `.env`).

Catatan: login Google berbasis web (popup). Di APK Capacitor, popup ini bisa tidak jalan di WebView; bila itu
terjadi, pakai versi web/PWA atau tambahkan plugin login Google native.
Kebijakan konflik: bila perangkat lain punya versi lebih baru dan perangkat ini tidak punya perubahan
tertunda, versi cloud dipakai; bila ada perubahan tertunda, versi perangkat ini yang dikirim.


## Catatan keamanan & privasi (penting)

- Mode lokal menyimpan data ruang kerja di `localStorage` browser pada perangkat yang digunakan. Data tersebut **tidak dienkripsi saat tersimpan**; siapa pun yang memiliki akses ke profil browser/perangkat atau menjalankan skrip pada origin aplikasi berpotensi membacanya.
- Kata sandi lokal disimpan sebagai verifier PBKDF2-SHA-256 (310.000 iterasi) pada pendaftaran baru. Verifier lama bermigrasi setelah login berhasil. Ini memperlambat tebakan kata sandi, tetapi **bukan autentikasi server** dan tidak membuat data lokal menjadi terenkripsi.
- Login Google memverifikasi identitas melalui Google Identity Services dan file cadangan disimpan di Google Drive pengguna. Data cadangan JSON tidak dienkripsi oleh aplikasi sebelum diunggah; lindungi akun Google dan perangkat Anda.
- Jangan gunakan mode lokal sebagai sistem multi-pengguna yang memerlukan isolasi/otorisasi kuat, dan jangan menyimpan data sangat sensitif sebelum tersedia enkripsi-at-rest serta model autentikasi/otorisasi server yang sesuai.
- Gunakan HTTPS untuk deployment publik. Kredensial integrasi tidak boleh ditanam sebagai rahasia di frontend; `VITE_*` adalah konfigurasi build yang dapat dibaca pengguna.


---
## Dokumen
`HANDOFF.md` + `HANDOFF_V31.md` (status & langkah berikutnya; arsip lama di `docs/history/`) · `CHANGELOG.md` · `ROADMAP.md` · `PRIVACY.md` · `AI_SETUP.md` · `docs/` (SECURITY_REPORT, TEST_REPORT, AUDIT_REPORT, arsip HANDOFF).

## v18 — Device Migration
Recovery kini menyediakan panduan Pindah HP berbasis backup JSON terenkripsi. Salinan `prerestore`/`predrive` tetap bersifat lokal dan tidak digunakan sebagai mekanisme migrasi.

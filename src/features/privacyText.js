// Sumber tunggal teks Kebijakan Privasi (dipakai UI aplikasi dan PRIVACY.md lewat scripts/gen-privacy.mjs).
// Setiap klaim di sini harus bisa dibuktikan dari kode; tests/t_privacy.mjs memeriksa sebagian di antaranya.
// CATATAN: ini DRAF teknis, bukan nasihat hukum. Tinjau (mis. UU PDP) sebelum dijual.
export const PRIVACY_VERSION = '2026-11-29';

export const PRIVACY = {
  id: {
    title: 'Kebijakan Privasi',
    updated: 'Diperbarui',
    intro: 'LIFE OS adalah aplikasi pencatatan yang menyimpan data di perangkat Anda (local-first). Dokumen ini menjelaskan apa adanya: data apa yang dicatat, ke mana data pergi, dan apa batas perlindungannya.',
    sections: [
      {
        h: 'Ringkasan',
        p: [
          'Data keuangan dan catatan Anda disimpan di perangkat ini. Bila Anda masuk dengan Google, salinannya juga disimpan di Google Drive milik Anda sendiri.',
          'Kami tidak menjalankan server yang menyimpan data Anda. Aplikasi tidak mengirim data Anda ke penyelenggara aplikasi.',
          'Aplikasi sendiri TIDAK mengenkripsi data yang tersimpan di perangkat maupun cadangan di Drive. Lindungi perangkat dan akun Google Anda.',
        ],
      },
      {
        h: 'Data yang dicatat',
        p: [
          'Semua yang Anda masukkan: profil (nama, mata uang), akun/dompet, transaksi, anggaran, utang/piutang, tabungan, investasi, tugas, kalender, kebiasaan, catatan, dan untuk akun Bisnis: produk, stok, penjualan, karyawan, gaji, aset.',
          'Jika Anda masuk dengan Google, aplikasi membaca nama, alamat email, foto profil, dan ID akun Google Anda untuk menampilkan identitas dan menentukan ruang kerja.',
        ],
      },
      {
        h: 'Penyimpanan di perangkat',
        p: [
          'Data disimpan di penyimpanan browser (localStorage) pada perangkat ini. Data ini tidak dienkripsi oleh aplikasi; siapa pun yang dapat membuka profil browser/perangkat Anda berpotensi membacanya.',
          'Kata sandi lokal disimpan hanya sebagai hash satu arah (PBKDF2-SHA-256). PIN/kunci aplikasi disimpan di perangkat ini dan tidak ikut cadangan. Keduanya bukan enkripsi data.',
        ],
      },
      {
        h: 'Google Login dan Google Drive',
        p: [
          'Izin yang diminta: membuat dan membuka file yang dibuat aplikasi ini di Drive Anda (drive.file), serta identitas dasar (openid, email, profil). Aplikasi tidak dapat melihat file Drive Anda yang lain.',
          'Cadangan berupa file JSON (life-os-backup.json, dan life-os-backup-<id>.json untuk akun tambahan) di Drive Anda. Isinya teks biasa: aplikasi tidak mengenkripsinya sebelum diunggah. Dikirim lewat HTTPS.',
          'Token akses Google (berlaku sekitar 1 jam) dipertahankan selama sesi browser/tab dan tidak disimpan permanen di localStorage. Karena tidak ada server, “login Google” hanya menentukan identitas di sisi aplikasi pada perangkat Anda; tidak ada server kami yang memverifikasinya.',
          'Keluar menghapus token di perangkat ini. Anda dapat mencabut akses aplikasi kapan saja dari pengaturan akun Google Anda.',
        ],
      },
      {
        h: 'Pindai struk dan kamera',
        p: [
          'Kamera dipakai untuk pindai QR dan foto struk. Gambar dibaca di perangkat (OCR). Saat pertama kali dipakai, pustaka OCR memuat berkas pendukung (kode dan data bahasa) dari jaringan pengiriman konten (CDN) pihak ketiga; CDN tersebut dapat melihat alamat IP dan jenis perangkat Anda, bukan isi struk.',
          'Jika penyelenggara mengaktifkan “Baca struk dengan AI” (opsional, tidak aktif secara bawaan): foto/teks struk dan daftar kategori Anda dikirim ke layanan perantara (Cloudflare Worker) lalu ke Anthropic untuk dibaca. Hanya pada fitur ini data struk meninggalkan perangkat Anda selain ke Google Drive. Perlakuan data oleh Cloudflare dan Anthropic tunduk pada kebijakan masing-masing. Bila AI tidak aktif atau gagal, OCR di perangkat dipakai.',
        ],
      },
      {
        h: 'Ekspor, impor, dan cadangan manual',
        p: [
          'Ekspor JSON dapat dienkripsi dengan passphrase (AES-256-GCM, kunci diturunkan dengan PBKDF2). Bila passphrase dikosongkan, file ekspor berupa teks biasa. Kami tidak dapat memulihkan passphrase yang hilang.',
          'File ekspor dan laporan (PDF/Excel/CSV) menjadi tanggung jawab Anda setelah disimpan atau dibagikan.',
        ],
      },
      {
        h: 'Berbagi dengan pihak ketiga',
        p: [
          'Aplikasi tidak memakai pelacak iklan atau analitik, dan tidak menjual data Anda. Pihak ketiga yang terlibat: Google (login, pemuatan skrip Google Identity Services, Drive), CDN untuk berkas OCR, dan — hanya bila AI struk diaktifkan — Cloudflare dan Anthropic.',
        ],
      },
      {
        h: 'Kendali Anda',
        p: [
          'Ekspor data kapan saja. Atur ulang data dari Profil. “Hapus akun” menghapus file akun itu dari Google Drive Anda dan salinan lokalnya di perangkat ini; salinan di perangkat lain hilang saat disinkronkan atau dibersihkan di sana.',
          'Aplikasi menyimpan salinan pengaman lokal sebelum memulihkan data atau menimpa versi Drive (di perangkat ini). Salinan ini ikut terhapus bila Anda menghapus data situs di browser.',
        ],
      },
      {
        h: 'Batas keamanan',
        p: [
          'Aplikasi ini bukan sistem multi-pengguna dengan peran dan izin yang ditegakkan server. Jangan mengandalkannya untuk memisahkan akses antar karyawan atau antar orang pada satu perangkat.',
          'Perangkat yang dibagi, perangkat yang di-root, ekstensi browser berbahaya, atau skrip jahat pada halaman dapat membaca data lokal. Gunakan kunci layar/PIN perangkat.',
          'Cadangan otomatis hanya berjalan saat aplikasi aktif dan Google mengizinkan token; tanpa itu cadangan tertunda.',
        ],
      },
      {
        h: 'Perubahan dan kontak',
        p: ['Perubahan kebijakan ini dicantumkan di sini dengan tanggal pembaruan.'],
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    updated: 'Updated',
    intro: 'LIFE OS is a record-keeping app that keeps your data on your device (local-first). This document states plainly what data is recorded, where it goes, and where the protection ends.',
    sections: [
      {
        h: 'Summary',
        p: [
          'Your finance data and notes are stored on this device. If you sign in with Google, a copy is also stored in your own Google Drive.',
          'We run no server that stores your data. The app does not send your data to the app operator.',
          'The app itself does NOT encrypt data stored on the device or the backup on Drive. Protect your device and your Google account.',
        ],
      },
      {
        h: 'Data recorded',
        p: [
          'Everything you enter: profile (name, currency), accounts/wallets, transactions, budgets, debts/receivables, savings, investments, tasks, calendar, habits, notes, and for Business accounts: products, stock, sales, employees, payroll, assets.',
          'If you sign in with Google, the app reads your Google name, email address, profile picture and account ID to show your identity and select your workspace.',
        ],
      },
      {
        h: 'Storage on your device',
        p: [
          'Data is stored in browser storage (localStorage) on this device. The app does not encrypt it; anyone who can open your browser profile/device may be able to read it.',
          'The local password is stored only as a one-way hash (PBKDF2-SHA-256). The app lock PIN is stored on this device and is not part of backups. Neither is data encryption.',
        ],
      },
      {
        h: 'Google sign-in and Google Drive',
        p: [
          'Permissions requested: create and open files created by this app in your Drive (drive.file), plus basic identity (openid, email, profile). The app cannot see your other Drive files.',
          'The backup is a JSON file (life-os-backup.json, and life-os-backup-<id>.json for extra accounts) in your Drive. It is plain text: the app does not encrypt it before upload. It is sent over HTTPS.',
          'The Google access token (valid about 1 hour) is kept only for the browser/tab session and is not persisted in localStorage. Because there is no server, “Google sign-in” only establishes identity inside the app on your device; no server of ours verifies it.',
          'Signing out removes the token on this device. You can revoke the app’s access at any time from your Google account settings.',
        ],
      },
      {
        h: 'Receipt scanning and camera',
        p: [
          'The camera is used for QR scanning and receipt photos. Images are read on the device (OCR). On first use the OCR library loads supporting files (code and language data) from a third-party content delivery network (CDN); that CDN can see your IP address and device type, not the receipt contents.',
          'If the operator enables “Read receipts with AI” (optional, off by default): the receipt photo/text and your category list are sent to an intermediary service (Cloudflare Worker) and then to Anthropic to be read. Only for this feature does receipt data leave your device other than to Google Drive. Cloudflare and Anthropic handle data under their own policies. If AI is off or fails, on-device OCR is used.',
        ],
      },
      {
        h: 'Export, import and manual backup',
        p: [
          'JSON export can be encrypted with a passphrase (AES-256-GCM, key derived with PBKDF2). If you leave the passphrase empty, the export is plain text. We cannot recover a lost passphrase.',
          'Exported files and reports (PDF/Excel/CSV) are your responsibility once saved or shared.',
        ],
      },
      {
        h: 'Third parties',
        p: [
          'The app uses no advertising trackers or analytics and does not sell your data. Third parties involved: Google (sign-in, loading the Google Identity Services script, Drive), a CDN for OCR files, and — only if receipt AI is enabled — Cloudflare and Anthropic.',
        ],
      },
      {
        h: 'Your controls',
        p: [
          'Export your data at any time. Reset data from Profile. “Delete account” removes that account’s file from your Google Drive and its local copy on this device; copies on other devices disappear when they sync or are cleared there.',
          'The app keeps a local safety copy before restoring data or overwriting the Drive version (on this device). These copies are removed if you clear the site’s data in your browser.',
        ],
      },
      {
        h: 'Security limits',
        p: [
          'This app is not a multi-user system with server-enforced roles and permissions. Do not rely on it to separate access between employees or people sharing one device.',
          'Shared devices, rooted devices, malicious browser extensions or malicious scripts on the page can read local data. Use your device’s screen lock/PIN.',
          'Automatic backup runs only while the app is active and Google allows the token; otherwise backups are delayed.',
        ],
      },
      {
        h: 'Changes and contact',
        p: ['Changes to this policy are listed here with an updated date.'],
      },
    ],
  },
};

// Teks polos (dipakai PRIVACY.md). contact: string opsional dari konfigurasi build.
export function privacyToMarkdown(lang, contact = '') {
  const d = PRIVACY[lang];
  const out = [`# ${d.title} — LIFE OS`, '', `_${d.updated}: ${PRIVACY_VERSION}_`, '', d.intro, ''];
  d.sections.forEach((s) => {
    out.push(`## ${s.h}`, '');
    s.p.forEach((x) => out.push(x, ''));
    if (s.h === 'Perubahan dan kontak' || s.h === 'Changes and contact') {
      out.push(contact || (lang === 'id' ? '**[ISI SEBELUM RILIS: nama penyelenggara dan email kontak]**' : '**[FILL BEFORE RELEASE: operator name and contact email]**'), '');
    }
  });
  return out.join('\n').trimEnd() + '\n';
}

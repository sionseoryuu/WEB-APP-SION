# ROADMAP (diperbarui 29 Nov 2026)

Lingkungan asisten tanpa browser/Vite/jaringan: UI besar tidak ditulis buta. Build & Lighthouse diverifikasi di GitHub Actions. Rincian status: `HANDOFF.md`.

## Selesai
Audit & hardening awal · ekspor terenkripsi + restore aman · dialog terpadu (Tahap A) · sinkron Drive anti-konflik (Tahap B) · kebijakan privasi ID+EN · kontras tema otomatis · Lighthouse CI.

## Berikutnya (urut)
1. **Verifikasi di perangkat nyata:** hasil Actions (build + Lighthouse), restore/impor, konflik 2 perangkat, tema Terang.
2. **Tahap C sisa:** verifikasi alur "ganti HP" di perangkat nyata; layar pemulihan `prerestore`/`predrive` sudah tersedia; selesaikan bloker rilis (kontak, tinjauan hukum/UU PDP, Syarat Layanan, URL kebijakan publik).
3. **Tahap D — keamanan:** CSP (uji di browser dulu), audit XSS atas `App.jsx`, enkripsi Drive opsional.
4. **Tahap E — kualitas UI:** pecah `App.jsx` (11,6 ribu baris) + `React.lazy` (kunci skor performa), Playwright + axe untuk layar dalam-aplikasi, responsif tablet/desktop.
5. **Fitur:** Net Worth/Goals/Langganan/simulasi utang ke UI (`financeCalc.js`, skema aditif), bisnis (bon sebagian dari kasir, PPN, multi-gudang, PO, barcode, printer), produktivitas (Kanban, kalender, habit, catatan), asisten AI via Worker.

## Skor
Tidak ada skor baru tanpa bukti ukur. Terukur otomatis: Lighthouse (halaman awal) di CI. Skor audit awal (indikatif): UX 58, UI 58, Usability 55, Responsive 50, A11y 55, Security 38, Completeness 60.

# v29 — Workspace & Data Isolation Hardening

## Tujuan
Memperketat batas penyimpanan lokal antar ruang kerja tanpa mengubah format data JSON yang diekspor pengguna.

## Perubahan
- Menambahkan `workspaceIsolation.js` sebagai boundary penyimpanan lokal.
- Setiap workspace memiliki metadata scope internal: `{ version, base, id }`.
- Workspace lama yang belum memiliki metadata diberi stamp saat pertama dibaca.
- Pembacaan workspace menolak metadata yang tidak cocok, sehingga key/registry stale tidak diam-diam memuat blob workspace lain.
- Penulisan dan penghapusan workspace menggunakan helper scoped.
- Workspace ID non-main harus alfanumerik, konsisten dengan nama file Drive yang sudah dibatasi.
- Struktur data aplikasi dan format JSON import/export tetap tidak berubah.

## Batas keamanan
Ini adalah guard integritas/isolation di sisi klien, bukan sandbox kriptografis. Pengguna dengan akses DevTools tetap dapat memodifikasi `localStorage`. Perlindungan terhadap pembacaan oleh skrip pihak ketiga tetap bergantung pada CSP dan keamanan origin.

# LIFE OS v25 — Performance Baseline & CI Gates

## Tujuan
v25 mengubah performance budget dari diagnostik murni menjadi regression gate yang opt-in dan berbasis hasil build nyata.

## Perubahan
- `performance-baseline.json` menjadi tempat baseline production asset size.
- `npm run perf:baseline` membuat/memperbarui baseline setelah build yang benar-benar berhasil.
- `npm run perf:ci` memeriksa regresi ukuran asset terhadap baseline.
- CI hanya gagal jika total asset JS/CSS atau asset terbesar melewati baseline lebih dari 10%.
- Tanpa baseline nyata, pemeriksaan tetap diagnostik dan tidak memblokir.
- Lighthouse tetap menjadi gate terpisah; v25 tidak mengarang angka LCP/INP sebelum hasil browser nyata tersedia.

## Workflow yang disarankan
1. `npm install`
2. `npm test`
3. `npm run build`
4. `npm run perf:baseline` pada commit baseline yang telah diverifikasi.
5. Commit `performance-baseline.json`.
6. CI berikutnya menggunakan `npm run perf:ci`.
7. Jika Lighthouse menunjukkan regresi, evaluasi artifact sebelum menaikkan/menurunkan budget.

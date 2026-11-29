# v30 — Google Drive Sync & Conflict Resolution Hardening

## Tujuan
Memperketat sinkronisasi lintas perangkat per ruang kerja tanpa mengubah format data utama LIFE OS.

## Perubahan
- Drive file lookup sekarang mengambil `headRevisionId` selain `modifiedTime`.
- Push otomatis dapat membawa `expectRevision` dari versi Drive terakhir yang diketahui perangkat.
- Konflik terdeteksi berdasarkan revision ID bila tersedia; timestamp tetap menjadi fallback untuk kompatibilitas.
- `returnMeta` opsional memungkinkan alur sinkron utama menyimpan `modifiedTime` + `revisionId`, sementara API backup lama tetap mengembalikan timestamp seperti sebelumnya.
- Metadata sinkron tetap scoped per `workspaceKey`, sehingga revisi Personal dan Bisnis tidak bercampur.
- Jalur force overwrite tetap eksplisit dan tidak memakai pemeriksaan konflik biasa.

## Kompatibilitas
Format JSON backup tidak diubah. Backup lama yang tidak mempunyai revision metadata tetap dapat dipakai; sistem memakai `modifiedTime` sebagai fallback.

## Pengujian
`tests/t_drive.mjs` mencakup konflik timestamp, retry, timeout, duplicate creation, force overwrite, antrean workspace, dan konflik revision.

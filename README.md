# Dashboard HP Tower

Dashboard baca-saja untuk laporan perbaikan dari Google Form: status, petugas, lama kerja, serta evaluasi per minggu dan per bulan. Bahasa Indonesia (utama) dan Inggris.

## Pasang

1. Buka spreadsheet jawaban form, lalu **Extensions → Apps Script**.
2. Ganti isi `Code.gs`, buat file HTML bernama `Index`, lalu tempel isi `Index.html`.
3. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Only myself**.

Saat diperbarui: **Deploy → Manage deployments → Edit → New version**.

## Pemakaian

Isi kolom `Status` (`Baru`, `Dikerjakan`, `Menunggu`, `Selesai`) dan `PIC` di spreadsheet. Jam mulai dan selesai tercatat otomatis.

Jangan buka akses web app untuk umum: isinya data tenant.

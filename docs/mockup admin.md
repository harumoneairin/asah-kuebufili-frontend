# MOCKUP ADMIN – KUE BU FILI

## 1. HALAMAN LOGIN

<img src="https://drive.google.com/thumbnail?id=1LadFY_csTFCY2AptXtbZUnctDcOgJmzN&amp;sz=w1600" alt="Halaman Login" width="600">

Halaman ini digunakan admin untuk masuk ke sistem dashboard dengan memasukkan username dan kata sandi yang telah terdaftar.

---

## 2. DASHBOARD ADMIN

<img src="https://drive.google.com/thumbnail?id=1-1yOqnaRAYmFA7wcS9N33XDS4ARu5BiH&amp;sz=w1600" alt="Dashboard Admin" width="600">

Halaman Dashboard menampilkan ringkasan pesanan berdasarkan statusnya dan menyediakan akses menuju Dashboard Analitik untuk melihat informasi penjualan.

---

## 3. DAFTAR PESANAN

<img src="https://drive.google.com/thumbnail?id=1NCz7ACWtIBzi-lSE8g7jrCCn3uqoR_bh&amp;sz=w1600" alt="Daftar Pesanan" width="600">

Halaman Daftar Pesanan menampilkan seluruh pesanan pelanggan beserta kode pesanan, nama pelanggan, tanggal, total pembayaran, dan status pesanan. Admin dapat mencari pesanan, memfilter berdasarkan tanggal atau status, serta membuka detail pesanan melalui tombol Detail.

---

## 4. DETAIL PESANAN

Halaman Detail Pesanan menampilkan informasi pelanggan, bukti pembayaran, dan rincian pesanan. Admin dapat mengelola pesanan berdasarkan statusnya dengan alur berurutan, yaitu Belum Dibayar - Menunggu Konfirmasi - Lunas - Diproses - Selesai. Perubahan status dilakukan sesuai tahapan dan tidak dapat dilewati.

### a. Belum Dibayar

<img src="https://drive.google.com/thumbnail?id=1hFzu8JofasXbaaVlSkUHJAN0MVwZ49DO&amp;sz=w1600" alt="Detail Pesanan Belum Dibayar" width="600">

Menampilkan pesanan yang belum memiliki bukti pembayaran. Admin dapat mengunggah bukti pembayaran atas nama pembeli atau membatalkan pesanan. Pembeli juga dapat membatalkan pesanannya sendiri selama bukti pembayaran belum diunggah.

### b. Menunggu Konfirmasi

<img src="https://drive.google.com/thumbnail?id=1uY7TAehMdAmLqnD-cqBn6cEdwAnBulZC&amp;sz=w1600" alt="Detail Pesanan Menunggu Konfirmasi" width="600">

Menampilkan pesanan yang sudah memiliki bukti pembayaran dan menunggu pemeriksaan admin. Admin dapat melihat bukti pembayaran, mengonfirmasi pembayaran melalui tombol **Konfirmasi Lunas**, atau membatalkan pesanan.

- Pembayaran harus diperiksa secara manual dan tidak dikonfirmasi otomatis oleh sistem.
- Pesanan baru dengan status **Menunggu Konfirmasi** akan muncul pada notifikasi lonceng. Jumlah notifikasi berkurang setelah admin membuka detail pesanan.

**Popup Konfirmasi Lunas**

<img src="https://drive.google.com/thumbnail?id=13ckO_UbJDFM8wzml-6azM7ryURCEc54R&amp;sz=w1600" alt="Popup Konfirmasi Lunas" width="300">

Popup ini memastikan pembayaran telah diperiksa dan sesuai sebelum status pesanan diubah menjadi Lunas.

### c. Lunas

<img src="https://drive.google.com/thumbnail?id=1i2reIbWMr_BQFB2Rg2rmzdQS3dXI2fvu&amp;sz=w1600" alt="Detail Pesanan Lunas" width="600">

Menampilkan pesanan yang pembayarannya telah diperiksa dan dikonfirmasi oleh admin. Admin dapat melanjutkan pesanan ke tahap Diproses.

### d. Diproses

<img src="https://drive.google.com/thumbnail?id=1TDRFu-KMlxeQUm7fAD65awTLOoR8KJv6&amp;sz=w1600" alt="Detail Pesanan Diproses" width="600">

Menampilkan pesanan yang sedang disiapkan. Admin dapat mengubah status menjadi Selesai setelah pesanan selesai disiapkan dan diserahkan.

### e. Selesai

<img src="https://drive.google.com/thumbnail?id=1n3-bOiDmxvMVXDD7FiULdMaM_knOrVkE&amp;sz=w1600" alt="Detail Pesanan Selesai" width="600">

Menampilkan pesanan yang telah selesai diproses. Admin hanya dapat melihat detail pesanan tanpa melakukan perubahan status lagi.

### f. Dibatalkan

<img src="https://drive.google.com/thumbnail?id=1_uSSn074iOyV4z6uX7m7OHlK2QgR3Tog&amp;sz=w1600" alt="Batalkan Pesanan oleh Pelanggan" width="600">
<img src="https://drive.google.com/thumbnail?id=11AKdJCD38PDTTLpNX92hY7pUZRi39cUB&amp;sz=w1600" alt="Batalkan Pesanan oleh Admin" width="600">

Menampilkan pesanan yang telah dibatalkan oleh pembeli atau admin. Status ini bersifat final dan tidak dapat dikembalikan ke status sebelumnya.

**Ketentuan pembatalan:**

- Pembeli hanya dapat membatalkan pesanan sebelum mengunggah bukti pembayaran.
- Admin dapat membatalkan pesanan pada status **Belum Dibayar**, **Menunggu Konfirmasi**, **Lunas**, dan **Diproses**.
- Pesanan berstatus **Selesai** atau **Dibatalkan** tidak dapat dibatalkan kembali.
- Jika pesanan yang sudah dibayar dibatalkan, pengembalian dana dilakukan secara manual di luar sistem. Sistem tidak menyediakan fitur refund.

**Popup Pembatalan Pesanan (belum pembayaran)**

<img src="https://drive.google.com/thumbnail?id=1S50arHhDr05_Cc3P_mbVJ4ZEreShU-cU&amp;sz=w1600" alt="Popup Batalkan Pesanan (belum pembayaran)" width="300">

Popup ini meminta konfirmasi bahwa pesanan yang dibatalkan tidak dapat dikembalikan ke status sebelumnya.

**Popup Pembatalan Pesanan (sudah pembayaran)**

<img src="https://drive.google.com/thumbnail?id=1PrOc78DwFNk_C3uOPWngJrQfPklYgrDA&amp;sz=w1600" alt="Popup Batalkan Pesanan (sudah pembayaran)" width="300">

Popup ini meminta konfirmasi pembatalan dan mengingatkan bahwa refund dilakukan secara manual di luar sistem.

---

## 5. LONCENG NOTIFIKASI

<img src="https://drive.google.com/thumbnail?id=1wiMHGtiT-vIZY4rIHpdjiU_NQyTDMFC1&amp;sz=w1600" alt="Lonceng Notifikasi" width="600">
<img src="https://drive.google.com/thumbnail?id=1FSRt2lO9oZZzkOd71zhdPAXHEktE_CPQ&amp;sz=w1600" alt="Daftar Pesanan dengan Filter Menunggu Konfirmasi" width="600">

Lonceng Notifikasi menampilkan pesanan berstatus Menunggu Konfirmasi yang belum dibuka admin. Admin dapat membuka detail pesanan dengan menekan salah satu notifikasi atau memilih **Lihat Semua Pesanan** untuk menuju halaman Daftar Pesanan dengan filter Menunggu Konfirmasi. Jumlah notifikasi berkurang setelah admin membuka detail pesanan terkait.

---

## 6. DAFTAR PRODUK

<img src="https://drive.google.com/thumbnail?id=1mEAdyyK6mfpjR1aqcYBuKJ9HX6q9N-sX&amp;sz=w1600" alt="Daftar Produk" width="600">

Halaman Daftar Produk menampilkan produk-produk yang tersedia di Kue Bu Fili berupa foto, nama, harga, jumlah varian, dan status ketersediaannya. Admin dapat menambah, mengedit, menghapus, mencari, serta mengatur ketersediaan produk (toggle).

**Popup Hapus Produk**

<img src="https://drive.google.com/thumbnail?id=10rdAS8vn0VMmbsv-Yp5gGlPFYNkXAr-o&amp;sz=w1600" alt="Popup Hapus Produk" width="300">

Produk akan dihapus dan tidak lagi ditampilkan di katalog.

**Popup Toggle Nonaktifkan Produk**

<img src="https://drive.google.com/thumbnail?id=18b4GA48_zn6mw80_eeVWxmRmCER3xsfq&amp;sz=w1600" alt="Popup Nonaktifkan Produk" width="300">

Produk akan ditandai **Tidak Tersedia** dan tidak dapat dipesan.

**Popup Toggle Aktifkan Produk**

<img src="https://drive.google.com/thumbnail?id=1cm416FJi_hs3KSGYQCk3_6Vli1OJLX-0&amp;sz=w1600" alt="Popup Aktifkan Produk" width="300">

Produk akan ditandai **Tersedia** dan dapat kembali dipesan.

---

## 7. FORM DETAIL PRODUK

<img src="https://drive.google.com/thumbnail?id=1ISxWfrhfmQiXQJBG4Cg3m1QZrB97ERpr&amp;sz=w1600" alt="Form Detail Produk" width="600">

Halaman ini digunakan admin untuk menambahkan atau mengedit informasi produk, seperti nama, deskripsi, foto, serta varian yang mencakup rasa, jumlah isi per kotak, dan harga setiap varian.

---

## 8. PENGATURAN TOKO

<img src="https://drive.google.com/thumbnail?id=1qUVW6hGspqnX0BIuLfJiv_SKCBgvjwyY&amp;sz=w1600" alt="Pengaturan Toko" width="600">

Halaman ini digunakan admin untuk mengatur status buka/tutup toko, informasi pembayaran, catatan pengambilan pesanan, dan nomor WhatsApp penjual.

# Panduan FE Admin & Catatan Integrasi ke BE


**Sumber yang dibandingkan:** kode FE (`asah-kuebufili-frontend-admin`), repo BE (`feat/backend-api` dan `main`), `API_CONTRACT.md` (DRAFT v1.1), `perubahan_dari_project_plan.md` (tracker), mockup admin, dan Project Plan (PDF). Jika kontrak dan Project Plan berbeda, FE mengikuti kontrak. Alurnya tetap mengikuti Project Plan.

---

## 1. Ringkasan

- FE admin sudah lengkap untuk 6 halaman: Login, Dashboard, Daftar Pesanan, Detail Pesanan, Produk (daftar dan form), dan Pengaturan Toko. Semuanya sudah dites memakai data tiruan (mock).
- **BE sudah punya semua endpoint admin**: login, pengaturan toko + QRIS, produk (GET/POST/PUT/DELETE), dan pesanan (daftar, detail, unggah bukti, ubah status), plus 4 endpoint pesanan pembeli. `GET /analytics/orders` untuk Streamlit juga ada.
- **FE sudah disesuaikan ke BE:** Info Pembayaran dikirim sebagai field datar (`bank_name`, `account_number`, `account_name`); unggah bukti memakai field `payment_proof`; riwayat memakai `payment_proof_uploaded_at`; alasan batal tampil walau `cancelled_by` belum ada; pesan hapus produk mengikuti `deleted_type`; `maxLength` 500/1000/1000 untuk pesan tutup, catatan pengambilan, dan deskripsi produk. **Belum pernah diuji ke BE asli**, baru ke mock.
- FE belum pernah dicoba ke BE asli. Karena itu ada beberapa field dan format yang masih asumsi (bagian 7).

---

## 2. Isi folder FE

```text
asah-kuebufili-frontend-admin/
├── index.html, vite.config.js, eslint.config.js, package.json   Konfigurasi Vite + React + Tailwind 4
├── .env.example            Contoh pengaturan lingkungan (lihat bagian 3)
├── README.md               Ringkasan proyek, aturan bisnis, aturan Git
├── docs/
│   ├── mockup-admin.md     Gambar mockup admin + penjelasan tiap halaman
│   ├── panduan-fe-admin-dan-integrasi-be.md   Dokumen ini
│   └── endpoint-admin-untuk-be.md   Endpoint admin untuk BE
├── public/favicon.svg
└── src/
    ├── main.jsx, App.jsx   Pintu masuk + daftar route
    ├── index.css           Warna tema (brand coklat), font Inter, penyembunyi ikon mata bawaan Edge
    ├── pages/admin/        Satu file per halaman (bagian 4)
    ├── components/admin/   Komponen khusus admin: AdminLayout, Sidebar, NotificationBell, PageHeader, ProductCard, OrderStatusBadge
    ├── components/ui/      Komponen umum: Button, Card, Field/TextInput, ToggleSwitch, ConfirmDialog, Toast
    ├── services/           Pemanggilan API (Axios) + data tiruan
    └── utils/              Fungsi bantu (auth, format, phone, validation)
```

### Route

| Route | Halaman | Perlu login |
|---|---|---|
| `/` | Dialihkan ke `/admin` | - |
| `/admin/login` | Login | Tidak |
| `/admin` | Dashboard | Ya |
| `/admin/orders` | Daftar Pesanan (bisa `?status=...`) | Ya |
| `/admin/orders/:code` | Detail Pesanan | Ya |
| `/admin/products` | Daftar Produk | Ya |
| `/admin/products/new` | Tambah Produk | Ya |
| `/admin/products/:id/edit` | Edit Produk | Ya |
| `/admin/store-settings` | Pengaturan Toko | Ya |
| lainnya | Dialihkan ke `/admin` | - |

`AdminLayout` memeriksa token. Jika belum login, pengguna dialihkan ke `/admin/login`. Jika sudah login lalu membuka halaman login, pengguna dialihkan ke `/admin`.

---

## 3. Cara menjalankan

```bash
npm install
cp .env.example .env     # lalu sesuaikan
npm run dev              # http://localhost:5173
```

| Variabel `.env` | Fungsi |
|---|---|
| `VITE_API_BASE_URL` | Alamat API. Bawaan `http://localhost:3000/api` (cocok dengan BE Express: port 3000, prefix `/api`) |
| `VITE_USE_MOCK` | `true` = semua request dijawab data tiruan di browser (tanpa BE). **Ubah ke `false` saat tes dengan BE asli** |
| `VITE_ANALYTICS_URL` | Alamat dashboard Streamlit untuk tombol "Buka Dashboard Analitik". Kosong = tombol nonaktif |

**Mode mock** (`services/mockAdapter.js`): login berhasil dengan username dan kata sandi apa saja yang tidak kosong. Isinya 5 produk, 125 pesanan contoh di semua status (termasuk 3 pesanan Menunggu Konfirmasi yang belum dilihat), dan pengaturan toko. Data kembali awal setiap halaman dimuat ulang. Mock meniru aturan kontrak: urutan status, `is_seen`, batas 5 MB, error 404/409/413/415.

---

## 4. Fitur per halaman

### 4.1 Login — `pages/admin/Login.jsx`
- Tampilan desktop (lg ke atas): kartu dua kolom. Kiri berlatar putih dengan shape lingkaran  Kanan berisi form. Tablet dan HP: panel kiri disembunyikan, form rata kiri.
- Isi: username, kata sandi (tombol mata untuk lihat/sembunyi), tombol Masuk dengan spinner, pesan error.
- Alur: kolom kosong atau login salah menampilkan "Username atau kata sandi salah". Berhasil: token disimpan di `localStorage` (`kbf_admin_token`) lalu masuk ke `/admin`.
- Ikon mata bawaan Edge disembunyikan lewat `index.css` supaya tidak dobel dengan tombol buatan sendiri.
- **API:** `POST /auth/login` → `{ token, expires_in }`.

### 4.2 Kerangka admin — `AdminLayout`, `Sidebar`, `NotificationBell`
- **Sidebar** (layar xl ke atas): Dashboard, Pesanan, Produk, Pengaturan Toko, dan tombol Keluar (menghapus token). Di bawah xl menunya jadi dropdown dari tombol hamburger.
- **Lonceng** melayang di pojok kanan atas. Angkanya diambil dari `unread_notification_count`. Data dimuat ulang tiap **30 detik**, saat pindah halaman, dan saat lonceng dibuka.
- Dropdown lonceng menampilkan maksimal 5 pesanan Menunggu Konfirmasi yang belum dibuka (format "nama | total"). Klik satu item membuka detail pesanannya. "Lihat semua pesanan" membuka `/admin/orders?status=MENUNGGU_KONFIRMASI`.
- **Token kedaluwarsa:** respons 401 di halaman mana pun membersihkan token dan mengarahkan ke login (`services/api.js`).
- **API:** `GET /admin/orders` (lonceng memakai endpoint yang sama dengan Daftar Pesanan).

### 4.3 Dashboard — `Dashboard.jsx`
- **Chip status toko** (Toko Buka hijau / Toko Tutup merah) dari `GET /store/settings`. Chip bisa diklik menuju Pengaturan Toko.
- **6 kartu ringkasan pesanan** dengan urutan: Belum Dibayar, Menunggu Konfirmasi, Lunas, Sedang Diproses, Dibatalkan, Selesai. Setiap kartu bisa diklik menuju Daftar Pesanan dengan filter status itu. Kartu Menunggu Konfirmasi punya keterangan "N belum dilihat".
- **Kartu Dashboard Analitik** dengan tombol yang membuka Streamlit di tab baru (dari `VITE_ANALYTICS_URL`). Streamlit punya kata sandi sendiri, jadi tidak ada login ulang di FE.
- Jika gagal memuat, muncul pesan error dan tombol "Coba lagi".
- **Angka lonceng dan kartu Menunggu Konfirmasi boleh berbeda.** Lonceng menghitung yang belum dibuka. Kartu menghitung semua pesanan berstatus itu.
- **API:** `GET /admin/orders` (dihitung per status di FE) dan `GET /store/settings`.

### 4.4 Daftar Pesanan — `OrderList.jsx`
- **Filter status** (chip): Semua, Belum Dibayar, Menunggu Konfirmasi, Lunas, Diproses, Selesai, Dibatalkan. Filter dibaca dari `?status=` di URL, jadi kartu Dashboard dan lonceng bisa langsung menuju filter yang tepat.
- **Cari** berdasarkan kode pesanan atau nama pelanggan.
- **Filter tanggal:** Semua tanggal, Hari ini, 7 hari terakhir, 30 hari terakhir, Bulan ini, atau rentang tanggal sendiri. Tanggal dihitung dalam WIB.
- **Urutan:** menurut tanggal pemesanan, Terbaru (bawaan) atau Terlama.
- **Halaman:** 12 baris per halaman. Setiap ganti filter, cari, atau urutan kembali ke halaman 1.
- Pesanan Menunggu Konfirmasi yang belum dibuka diberi titik merah dan teks tebal (sama dengan hitungan lonceng).
- Tombol **Detail** membuka halaman detail. Tampilan HP berupa kartu, desktop berupa tabel.
- **API:** `GET /admin/orders` sekali. Semua filter, cari, urut, dan halaman dikerjakan di FE.

### 4.5 Detail Pesanan — `OrderDetail.jsx`
- Menampilkan info pelanggan (nama, WhatsApp), catatan pembeli, bukti bayar (pratinjau bisa diperbesar), riwayat waktu, dan rincian pesanan (produk, varian, kotak, pcs, harga, subtotal, total), serta badge status.
- **Aksi menurut status** (sesuai mockup):

| Status | Tombol |
|---|---|
| Belum Dibayar | Pilih File + Unggah Bukti, Batalkan |
| Menunggu Konfirmasi | Konfirmasi Lunas (popup), Batalkan |
| Lunas | Proses Pesanan, Batalkan |
| Diproses | Tandai Selesai, Batalkan |
| Selesai, Dibatalkan | Tidak ada aksi |

- **Unggah bukti atas nama pembeli:** dua langkah. Pilih File hanya memilih file dan menampilkan pratinjau. Tombol Unggah Bukti baru aktif setelah ada file dan baru mengirim ke server. Format JPG/PNG/WEBP, maksimal 5 MB, divalidasi di FE.
- **Batalkan:** popup konfirmasi dengan kolom alasan opsional (maksimal 200 karakter, dikirim sebagai `cancel_reason`). Peringatan "refund manual" hanya muncul jika bukti bayar sudah ada. Jika BE mengembalikan `cancel_reason`, FE menampilkannya.
- **Lunas dan Selesai:** setelah berhasil, muncul popup dengan tombol "Buka WhatsApp" memakai `whatsapp_redirect_url`. Tidak dibuka otomatis karena browser sering memblokir tab baru setelah request async.
- Proses Pesanan dan Tandai Selesai langsung jalan tanpa popup, karena mockup tidak memuatnya.
- **API:** `GET /admin/orders/:code` (BE menandai `is_seen`), `PATCH /admin/orders/:code/status`, `POST /admin/orders/:code/payment-proof` (field `payment_proof`, mengikuti BE; kontrak masih menulis `proof_image`, perlu disepakati dengan Farida).

### 4.6 Daftar Produk — `ProductList.jsx` + `ProductCard.jsx`
- Kartu produk: foto (atau placeholder jika kosong), nama, rentang harga, jumlah varian, badge Tersedia/Tidak tersedia, toggle ketersediaan, tombol Edit dan Hapus.
- Cari produk berdasarkan nama (dikerjakan di FE).
- Toggle ketersediaan dan Hapus memakai popup konfirmasi. Setelah Hapus, daftar dimuat ulang karena produk yang sudah pernah dipesan hanya dinonaktifkan oleh server (soft delete).
- Pesan sukses (toast) dari halaman form dibawa lewat state router dan dihapus setelah tampil.
- **API:** `GET /admin/products`, `PUT /admin/products/:id` (`{ is_available }` saja untuk toggle), `DELETE /admin/products/:id`.

### 4.7 Tambah / Edit Produk — `ProductForm.jsx`
- Field: Nama Produk, Deskripsi, status Tersedia, foto (opsional), dan daftar Varian (tiap baris: Rasa, Isi per kotak, Harga per kotak; bisa tambah dan hapus baris).
- Validasi di FE mengikuti kontrak bagian 5: nama wajib dan maksimal 100 karakter, minimal 1 varian, rasa wajib dan maksimal 50 karakter, isi per kotak bilangan bulat minimal 1, harga bilangan bulat lebih dari 0, kombinasi rasa + isi tidak boleh kembar (huruf besar/kecil diabaikan), foto JPG/PNG/WEBP maksimal 5 MB.
- Mode Edit memuat produk dari `GET /admin/products` lalu mencari `id` di FE.
- Berhasil simpan: kembali ke daftar dengan toast.
- **API:** `POST /admin/products` (multipart), `PUT /admin/products/:id` (multipart jika ada foto baru, selain itu JSON).

### 4.8 Pengaturan Toko — `StoreSettings.jsx`
- **Status Toko:** toggle Buka/Tutup dengan popup konfirmasi. Disimpan langsung (hanya `is_open`). Ada kolom **Pesan Saat Toko Tutup** (`closed_message`).
- **Informasi Pembayaran:** Nama Bank, Nomor Rekening (hanya angka), Nama Pemilik Rekening, dan unggah gambar QRIS (pratinjau dulu, baru terkirim saat Simpan). Dikirim sebagai field datar `bank_name`, `account_number`, `account_name` (hanya yang berubah; kosong dikirim `""`, BE menyimpannya `null`).
- **Catatan Pengambilan (`pickup_note`):** teks bebas yang tampil di nota pembeli.
- **WhatsApp Penjual (`seller_whatsapp`):** wajib diisi. Input boleh `08xx`, `628xx`, atau `+628xx`. FE mengirim digit saja dan server yang menormalkan ke `628xxx`.
- Tombol Simpan hanya mengirim field yang berubah (PATCH sebagian). Urutan: unggah QRIS dulu, lalu PATCH, lalu data diambil ulang dari server.
- **API:** `GET /store/settings`, `PATCH /admin/store/settings`, `POST /admin/store/qris` (field `image`).

---

## 5. Komponen, services, dan utils

| File | Fungsi |
|---|---|
| `components/ui/Button.jsx` | Tombol. Varian: primary, soft, neutral, danger, dangerSolid, outline (border coklat, dipakai untuk tombol unggah), dark, warning, slate, info, success. Ukuran md/sm. Bisa jadi link (`as="a"`) |
| `Card.jsx`, `Field.jsx` | Kartu putih bersudut bulat; label + input + pesan error |
| `ToggleSwitch.jsx`, `Toast.jsx` | Saklar; pesan sukses/gagal sementara |
| `ConfirmDialog.jsx` | Popup konfirmasi (bisa berisi konten tambahan, mis. kolom alasan batal) |
| `PageHeader.jsx` | Judul halaman + tombol kembali (`backTo`) |
| `OrderStatusBadge.jsx` | Badge warna per status |
| `services/api.js` | Instance Axios: base URL, token Bearer otomatis, 401 ke login, `getErrorMessage()`, mode mock |
| `services/authService.js`, `orderService.js`, `productService.js`, `storeService.js` | Satu fungsi per endpoint. `orderService.getOrderSummary()` menghitung ringkasan Dashboard di FE |
| `services/mockAdapter.js` | Data tiruan. **Hapus atau nonaktifkan saat BE siap** |
| `utils/auth.js` | Simpan/baca/hapus token di `localStorage` (aman bila storage diblokir) |
| `utils/format.js` | `formatRupiah`, `getPriceRange`, `formatDateTime` (WIB), `toWibDateKey` |
| `utils/phone.js` | Validasi dan format nomor WhatsApp |
| `utils/validation.js` | Validasi file gambar (tipe dan 5 MB) |

---

## 6. Status BE dibanding kebutuhan FE

Dari repo `asah-kuebufili-backend` (zip terbaru 3 Des). Cabang `feat/backend-api` berisi kode Express + Supabase dan bagian Python (chatbot FastAPI). Cabang `main` hanya berisi bagian Python dan dokumen, belum ada kode Express. Kontrak, tracker, dan Project Plan tidak berubah dari pengecekan sebelumnya.

| Endpoint yang dipakai FE admin | Di kontrak | Di BE |
|---|---|---|
| `POST /auth/login` | Bagian 4 | **Ada** |
| `GET /store/settings` | Bagian 3 | **Ada** |
| `PATCH /admin/store/settings` | Bagian 3 | **Ada, tapi bentuk body beda** (temuan l) |
| `POST /admin/store/qris` | Bagian 3 | **Ada** |
| `GET/POST/PUT/DELETE /admin/products` | Bagian 5 | Ada (belum diuji FE ke BE asli) |
| `GET /admin/orders`, `GET /admin/orders/:code`, `PATCH .../status`, `POST /admin/orders/:code/payment-proof` | Bagian 7 | Ada (belum diuji FE ke BE asli) |
| `GET /analytics/orders` | Bagian 9 | Belum (dipakai Streamlit, bukan FE admin) |

Endpoint yang sudah ada tetapi bukan untuk FE admin: `GET /products` (publik), `POST /orders`, `GET /orders/:order_code`, `PATCH /orders/:order_code/cancel`, dan `POST /orders/:order_code/payment-proof` (sisi pembeli). Chatbot FastAPI (`app/`, model intent, dataset) juga sudah masuk.

**Yang sudah cocok dengan FE:**
- **Login:** kosong atau salah mengembalikan 401 "Username atau kata sandi salah". Sukses mengembalikan `data: { token, expires_in: 86400 }` (JWT 24 jam). Password dibandingkan dengan bcrypt.
- **Pengecekan token:** semua `/admin/store/*` memakai middleware JWT. Token salah, kedaluwarsa, atau tanpa header: 401 `UNAUTHORIZED` (FE otomatis kembali ke login). Middleware ini bisa dipakai ulang untuk endpoint produk dan pesanan.
- `GET /store/settings` dan respons `PATCH` serta `POST /qris` memakai bentuk yang sama: `is_open`, `closed_message`, `pickup_note`, `payment_info` (`null` jika bank, rekening, nama, dan QRIS semuanya kosong), `seller_whatsapp`. Cocok dengan yang dibaca FE.
- `PATCH` menerima field sebagian dan mengubah `''` menjadi `null`. Nomor WA dinormalkan ke `628xxx`. `is_open` harus boolean sungguhan (FE sudah mengirim boolean).
- `POST /admin/store/qris` memakai field `image`, menyimpan ke bucket `qris`, mengembalikan `qris_image_url` (URL publik), dan menghapus QRIS lama setelah yang baru tersimpan.
- BE memakai port 3000, prefix `/api`, CORS aktif, dan format respons `{success, message, data}`. Jadi `VITE_API_BASE_URL` bawaan FE sudah cocok. JSON rusak dijawab 400 `VALIDATION_ERROR`.
- Respons pesanan pembeli memuat `notes` dan item (`product_name, variant_name, flavor, pcs_per_box, price, box_count, quantity, subtotal`). Ini mendukung asumsi FE no. 3 dan 7 di bagian 7.
- Tabel `orders` sudah punya `payment_proof_uploaded_by` (`BUYER`) dan `payment_proof_uploaded_at`. Unggah bukti pembeli mengubah status ke `MENUNGGU_KONFIRMASI`, dan pembatalan pembeli hanya diterima dari `BELUM_DIBAYAR`. Sesuai kontrak.
- Kode pesanan acak `KBF-YYMMDD-XXXX` (WIB), nomor WA pembeli dinormalkan ke `628xxx`, dan total dihitung server.
- Upload memeriksa tipe file dari isi file (magic bytes), jadi file yang hanya diganti ekstensinya akan ditolak.

**Yang belum cocok atau belum ada:**

| # | Temuan | Dampak ke FE admin |
|---|---|---|
| l | **[SUDAH DIPERBAIKI di FE 8 Des: FE kini kirim field datar.]** BE meminta field datar** `bank_name`, `account_number`, `account_name` (Joi menolak key yang tidak dikenal). **FE mengirim objek bersarang** `payment_info: { bank_name, account_number, account_name }`, atau `payment_info: null` jika dikosongkan | **Simpan Pengaturan Toko akan gagal 400 setiap kali Informasi Pembayaran diubah.** Pilihan: (1) FE diubah mengirim field datar (kosong dikirim `""`, BE menjadikannya `null`), perubahannya kecil di `buildPatch` pada `StoreSettings.jsx`; atau (2) BE menerima `payment_info` bersarang. Perlu disepakati dulu, lalu kontrak bagian 3 dilengkapi |
| m | BE membatasi `closed_message` maksimal 500 karakter dan `pickup_note` maksimal 1000 karakter. Kolom di FE belum punya batas | Teks yang lebih panjang ditolak 400. Sebaiknya FE menambah `maxLength` yang sama |
| a | **[FE 8 Des mengikuti BE: `payment_proof`.]** Field unggah bukti di BE: `payment_proof`. Kontrak dan FE admin: `proof_image` | Endpoint admin sebaiknya mengikuti kontrak. Jika BE mau seragam `payment_proof`, di FE cukup ganti satu baris di `orderService.js` |
| b | Error upload BE: 400 `FILE_TOO_LARGE` dan `INVALID_FILE_TYPE`. Kontrak: 413 `PAYLOAD_TOO_LARGE` dan 415 `UNSUPPORTED_FILE_TYPE` | FE hanya membaca `error.message` dan memvalidasi file lebih dulu, jadi tidak terpengaruh. Sebaiknya BE atau kontrak disamakan |
| c | Respons unggah bukti pembeli memakai `whatsapp_url`. Kontrak: `contact_seller_url` | Sisi pembeli. Tidak mempengaruhi FE admin |
| d | Bukti bayar disimpan sebagai `payment_proof_path` di bucket `payment-proofs`, belum ada `payment_proof_url` | Admin butuh URL. Jika bucket privat, perlu signed URL. (Bucket `qris` memakai URL publik, jadi harus diatur publik) |
| e | Belum ada kolom `is_seen`, `confirmed_at`, `processed_at`, `completed_at`, `cancelled_at`, `cancelled_by`, `cancel_reason`. Pembatalan pembeli hanya mengubah status | Lonceng butuh `is_seen`. Riwayat waktu dan "Dibatalkan oleh" tidak akan tampil sampai kolomnya ada (FE aman, baris hanya tampil jika datanya ada) |
| f | **[SUDAH DIPERBAIKI di FE: membaca `paid_at ?? payment_proof_uploaded_at`.]** Waktu bukti diunggah di BE bernama `payment_proof_uploaded_at` | Salah satu perlu menyesuaikan. Di FE cukup ubah `buildTimeline` di `OrderDetail.jsx` |
| g | Respons pembeli menyamarkan nomor WA (`6281****7890`) | Detail admin harus mengirim nomor lengkap |
| h | ID produk dan varian berupa UUID (divalidasi Joi) | Tidak masalah untuk FE (memakai `id` apa adanya). Hanya data mock yang memakai `prod-001` |
| i | `.env.example` Node belum memuat `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`. Tanpa tiga yang terakhir, login mengembalikan 500 "Konfigurasi autentikasi server belum lengkap" | Perlu dilengkapi, ditambah cara membuat `ADMIN_PASSWORD_HASH` (bcrypt) supaya tim lain bisa login |
| j | Skema database tidak ada di repo (tabel `products`, `product_variants`, `store_settings`, `orders`, `order_items`, bucket `qris` dan `payment-proofs`) | Mohon dicommit sebagai file SQL |
| k | Nomor WA penjual cadangan `6281234567890` tertulis langsung di kode saat `seller_whatsapp` kosong (di `routes/orders.js`) | Sebaiknya dihapus sebelum demo |
| n | Belum ada cara menghapus QRIS (hanya mengganti) | FE juga tidak menyediakan tombol hapus QRIS, jadi tidak bermasalah |

Catatan lain:
- Library `joi`, `multer`, `bcryptjs`, dan `jsonwebtoken` sudah dipakai.
- `test_api.py` (Python) masih memakai nomor `wa.me` yang ditulis langsung dan daftar produk lama ("Pisang Bolen, Risol, Snack Box").
- Dataset intent chatbot: 5 label (masing-masing 50 baris) dan labelnya sama dengan kontrak bagian 8.
- Isi kode Python (chatbot) tidak ikut diperiksa di dokumen ini.
- Kode BE dibaca saja, belum dijalankan (butuh Supabase asli).

---

## 7. Yang perlu dikonfirmasi ke BE sebelum integrasi

**Bentuk data yang diasumsikan FE tapi belum tertulis di kontrak:**

| # | Asumsi FE | Kenapa penting |
|---|---|---|
| 1 | `GET /admin/orders` mengembalikan `data.orders[]` (isi: `order_code, customer_name, customer_wa, total_amount, status, is_seen, created_at`) dan `data.unread_notification_count`. FE juga menerima `data.items[]` | Kontrak hanya menulis "daftar pesanan + unread_notification_count" tanpa bentuk pembungkus |
| 2 | Daftar pesanan dikirim lengkap, tanpa halaman | Pencarian, filter tanggal, urutan, dan halaman dikerjakan di FE. Jika pesanan sudah ribuan, minta parameter `search`, `start_date`, `end_date`, `sort`, `page`, `limit` |
| 3 | Detail pesanan punya `notes` (catatan pembeli) | Kontrak bagian 7 masih menulis "alamat" padahal pengiriman sudah dihapus. Seharusnya `notes` |
| 4 | Detail pesanan punya waktu per tahap: `paid_at`, `confirmed_at`, `processed_at`, `completed_at`, `cancelled_at` | Untuk riwayat teks di detail. FE hanya menampilkan baris yang ada nilainya. Alternatif: satu array `status_history: [{ status, at }]` |
| 5 | Detail pesanan punya `cancelled_by` (`ADMIN` atau `BUYER`) | Untuk tulisan "Dibatalkan oleh ...". Nilai selain `ADMIN` ditampilkan sebagai "Pelanggan", jadi nilai lain (mis. `SISTEM`) akan salah label |
| 6 | `payment_proof_url` bernilai `null` jika belum ada bukti, dan ada `payment_proof_uploaded_by` (`BUYER`/`ADMIN`) | Tampilan bukti dan tulisan siapa yang mengunggah |
| 7 | Item pesanan memakai field bagian 6: `product_name, variant_name, pcs_per_box, price, box_count, quantity, subtotal` | Rincian di detail |
| 8 | `cancel_reason` (maksimal 200 karakter) dikirim di body PATCH status dan dikembalikan di detail | Tracker no. 15 masih "Menunggu persetujuan" |
| 9 | Tidak ada endpoint ringkasan, jadi Dashboard menghitung per status dari `GET /admin/orders` | Usulan: `GET /admin/orders/summary` → `{ total, BELUM_DIBAYAR, MENUNGGU_KONFIRMASI, LUNAS, DIPROSES, DIBATALKAN, SELESAI }`. Cukup ganti isi `getOrderSummary()` di FE |
| 10 | Lonceng memakai daftar yang sama dengan Daftar Pesanan | Jika daftar nanti dipaginasi, lonceng butuh parameter sendiri (mis. `?status=MENUNGGU_KONFIRMASI&is_seen=false&limit=5`) |

**Produk:**

| # | Asumsi FE | Kenapa penting |
|---|---|---|
| 11 | Belum ada `GET /admin/products/:id`, jadi halaman Edit memuat semua produk lalu mencari di FE | Boros jika produk banyak |
| 12 | Belum ada parameter pencarian untuk `GET /admin/products` (pencarian di FE) | Hanya `GET /products` publik yang punya `?search=` |
| 13 | `variants` di multipart dikirim sebagai **string JSON**: `[{"flavor","pcs_per_box","price"}]` | Format ini belum tertulis di kontrak |
| 14 | `PUT /admin/products/:id` dianggap mengganti (replace) seluruh varian. FE selalu mengirim `name, description, is_available, variants` lengkap. Toggle di daftar mengirim `{ "is_available": true/false }` saja (dianggap boleh sebagian) | Kontrak belum menjelaskan sebagian atau penuh, dan nasib varian yang tidak dikirim |
| 15 | Setelah DELETE, FE memuat ulang daftar | Respons dan visibilitas produk yang di-soft-delete belum dijelaskan |

**Lain-lain:**

| # | Poin |
|---|---|
| 16 | Bentuk `error.details` untuk `VALIDATION_ERROR` belum dirinci. FE baru menampilkan `error.message` |
| 17 | **Body `PATCH /admin/store/settings` untuk info pembayaran.** FE mengirim `payment_info: { bank_name, account_number, account_name }` (atau `null`), BE meminta `bank_name`, `account_number`, `account_name` sebagai field datar (temuan l di bagian 6). Perlu diputuskan satu bentuk dan ditulis di kontrak bagian 3. `qris_image_url` hanya diubah lewat `POST /admin/store/qris` |
| 18 | Masa berlaku JWT 24 jam sudah diterapkan di BE (`expires_in: 86400`). FE tidak menyimpan waktu kedaluwarsa dan hanya bereaksi pada 401 (tracker no. 15 masih menunggu persetujuan) |
| 19 | `whatsapp_redirect_url` harus ada di respons PATCH status untuk `LUNAS` dan `SELESAI` |
| 20 | Temuan a sampai g di bagian 6 (nama field `proof_image`, `payment_proof_url`, `paid_at`, nomor WA lengkap, dan kolom `is_seen` serta waktu status) |
| 21 | Temuan l dan m di bagian 6 (bentuk body info pembayaran dan batas panjang `closed_message` 500 serta `pickup_note` 1000) |

---

## 8. Selisih Project Plan dan kontrak

Project Plan yang dikirim (PDF) masih memuat beberapa hal lama. Bagian "Perubahan dari use case" di PDF adalah perubahan yang sudah disetujui, dan alurnya tetap kita pakai. Namun beberapa butir di dalamnya berbeda dengan kontrak/tracker yang lebih baru, jadi **perlu satu keputusan akhir**.

| Hal | Project Plan (PDF) | Kontrak / tracker BE | Yang dipakai FE admin |
|---|---|---|---|
| Pembatalan otomatis 24 jam | Ada. Pesanan tidak dibayar lebih dari 24 jam otomatis Dibatalkan | Tidak ada (tracker no. 4: Menunggu persetujuan) | Tidak ada timer di FE. Jika dipakai, BE perlu mengirim `cancelled_by: SISTEM` dan FE perlu menambah labelnya |
| Pengantaran dan ongkir | Pengantaran sampai jarak maksimal dengan ongkir tetap; admin mengatur jarak dan ongkir | Tanpa ongkir dan pilihan pengiriman. Hanya `pickup_note` (tracker no. 3 dan 16: Sepakat, berdasarkan keterangan PIC owner) | Pengaturan Toko hanya punya `pickup_note`. Jika ongkir dihidupkan lagi, halaman ini perlu field baru |
| Status Menunggu Konfirmasi | Tidak ada. Status Lunas langsung setelah bukti diunggah | Ada (tracker no. 6: Menunggu persetujuan). Mockup admin juga memakainya | Dipakai |
| Pembatalan oleh admin | "Pembatalan setelah bukti bayar diunggah" dan refund masuk daftar tidak dikerjakan | Admin boleh membatalkan kapan saja kecuali Selesai/Dibatalkan, refund manual (tracker no. 7: Menunggu persetujuan). Mockup admin memakainya | Dipakai, dengan peringatan refund manual |
| Unggah bukti oleh admin | Tidak disebut | Ada (tracker no. 8: Menunggu persetujuan). Mockup admin memakainya | Dipakai |
| Balasan chatbot untuk bukti bayar | "Bukti diterima, sedang dicek penjual" | Bot hanya katalog dan FAQ, tahap transaksi tidak ditangani (tracker no. 12: Sepakat) | Tidak berpengaruh ke FE admin |
| Teknologi | API di dalam Next.js, Fetch API | Repo BE memakai Express terpisah. FE admin memakai Vite + React + Axios | Mengikuti repo yang ada |
| Dashboard | Streamlit, dibuka dari menu Dashboard di admin | Sama | Kartu ringkasan status + tombol buka Streamlit (`VITE_ANALYTICS_URL`) |

Sebagian besar baris di atas sudah tercatat di tracker no. 19 ("Project Plan dan skenario uji disesuaikan", status Belum dikerjakan).

---

## 9. Temuan di dokumen BE

- **Tabel ringkasan di tracker tidak cocok dengan log.** Ringkasan menulis 7 Sepakat dan 9 Menunggu persetujuan. Jika dihitung dari log, ada 5 Sepakat (no. 1, 2, 3, 12, 16), 11 Menunggu persetujuan, 2 Menunggu jawaban, dan 1 Belum dikerjakan (total 19).
- Tracker menyebut `API_CONTRACT_FINAL.md` dan `delivery_note`, sedangkan berkas yang ada bernama `API_CONTRACT.md` (status DRAFT v1.1) dan memakai `pickup_note`.
- Lokasi dokumen berbeda: di `feat/backend-api` ada di folder `docs/`, di `main` ada di root. Isinya identik.
- Kontrak bagian 10 mencantumkan `SELLER_WHATSAPP_NUMBER` sebagai variabel lingkungan, sedangkan BE membaca `seller_whatsapp` dari tabel `store_settings` (yang diubah admin). Sebaiknya pilih satu sumber.
- Kontrak bagian 3 dan 7 masih memuat sisa kata lama: "catatan pengantaran" dan "alamat".

---

## 10. Cara pindah dari mock ke BE asli

1. Di `.env`: `VITE_USE_MOCK=false` dan `VITE_API_BASE_URL` diarahkan ke BE.
2. Pastikan CORS BE mengizinkan alamat FE. Jika FE nanti di-deploy sebagai situs statis (mis. Vercel), pastikan semua alamat `/admin/...` diarahkan ke `index.html` supaya refresh halaman tidak 404 (belum ada file pengaturannya di repo).
3. Uji berurutan: login (benar, salah, kosong) -> Pengaturan Toko -> Produk -> Daftar Pesanan -> Detail Pesanan -> lonceng.
4. Cocokkan bentuk respons dengan bagian 7. Jika ada yang berbeda, ubah di `services/` saja dan halaman tidak perlu disentuh.
5. Jangan pakai sisa file mock: hapus `services/mockAdapter.js` dan baris `VITE_USE_MOCK` di `api.js` setelah semuanya terhubung.
6. Siapkan `VITE_ANALYTICS_URL` setelah dashboard Streamlit di-deploy.

---

## 11. Belum ada atau di luar FE admin

- Halaman pembeli (katalog, keranjang, nota, cek status) dikerjakan.
- Dashboard Streamlit, model prediksi, dan chatbot dikerjakan tim DS dan AE.
- Koleksi Postman (tugas FS admin di Project Plan) tidak ada di zip FE.
- Fitur yang sengaja tidak ada: ongkir, pembatalan otomatis 24 jam, refund, notifikasi push (lonceng memakai polling 30 detik).

## 12. Sisa pekerjaan di sisi BE (cek 8 Des)

- (Cek ulang 8 Des: BE belum berubah untuk poin ini.) Tambah `confirmed_at`, `processed_at`, `completed_at`, `cancelled_at`, `cancelled_by` di respons detail pesanan (alasan batal sudah tampil tanpa `cancelled_by`, tapi "Dibatalkan oleh" belum).
- Lengkapi `.env.example`: `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.
- Commit skema SQL dan bucket: `product-images` (publik), `qris` (publik), `payment-proofs` (privat; URL bertanda tangan berlaku 1 jam).
- Samakan kode error upload: BE 400 `FILE_TOO_LARGE`/`INVALID_FILE_TYPE`, kontrak 413/415.
- Pembeli: BE memakai `whatsapp_url`, kontrak `contact_seller_url`. Hapus fallback nomor `6281234567890` di `routes/orders.js`.
- `DELETE /admin/products/:id` mengembalikan `deleted_type` (`soft_delete`/`hard_delete`). Varian yang pernah dipesan tidak bisa dihapus (409).
- Putuskan nama field `payment_proof` vs `proof_image` dan perbarui kontrak.

# Daftar Endpoint BE yang Dibutuhkan FE Admin

Dasar: `API_CONTRACT.md` DRAFT v1.1 dan kode FE admin (`asah-kuebufili-frontend-admin`). Dicek ke repo BE (cabang `feat/backend-api` dan `main`)

**Status BE:** semua 12 endpoint di bawah **sudah ada** di BE. FE sudah disesuaikan (info pembayaran field datar, upload bukti `payment_proof`), tapi belum diuji ke BE asli. Sisa tugas BE ada di bagian "Hal yang perlu dikonfirmasi". Endpoint pesanan pembeli juga sudah ada, tapi itu bukan untuk FE admin.

## Aturan umum

- Prefix `/api` (FE memakai `http://localhost:3000/api`). Format respons `{ success, message, data }`. Error: `{ success:false, error:{ code, message, details } }`. FE menampilkan `error.message`.
- Semua endpoint admin memakai header `Authorization: Bearer <jwt>`. Token salah atau kedaluwarsa: **401 `UNAUTHORIZED`** (FE otomatis kembali ke halaman login).
- Upload gambar: JPG/PNG/WEBP, maksimal 5 MB. Kontrak: 413 `PAYLOAD_TOO_LARGE` dan 415 `UNSUPPORTED_FILE_TYPE`.
- Nomor WA: input boleh `08xx`, `628xx`, atau `+628xx`. Disimpan dan dikembalikan `628xxx`.
- CORS harus mengizinkan alamat FE.

## Daftar endpoint

| # | Endpoint | Auth | Di BE |
|---|---|---|---|
| 1 | `POST /auth/login` | Publik | Ada |
| 2 | `GET /store/settings` | Publik | Ada |
| 3 | `PATCH /admin/store/settings` | Admin | Ada (FE sudah kirim field datar) |
| 4 | `POST /admin/store/qris` | Admin | Ada |
| 5 | `GET /admin/products` | Admin | Ada |
| 6 | `POST /admin/products` | Admin | Ada |
| 7 | `PUT /admin/products/:id` | Admin | Ada |
| 8 | `DELETE /admin/products/:id` | Admin | Ada |
| 9 | `GET /admin/orders?status=` | Admin | Ada |
| 10 | `GET /admin/orders/:order_code` | Admin | Ada |
| 11 | `POST /admin/orders/:order_code/payment-proof` | Admin | Ada |
| 12 | `PATCH /admin/orders/:order_code/status` | Admin | Ada |

## Rincian per endpoint

### 1. `POST /auth/login`
- Body: `{ "username", "password" }`
- Sukses: `data: { "token", "expires_in": 86400 }`
- Salah atau kosong: **401** dengan pesan umum "Username atau kata sandi salah". Jangan membedakan username salah atau password salah.
- Env: `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (belum ada di `.env.example`).
- **Status: sudah sesuai** (401 pesan umum, `expires_in: 86400`, bcrypt).

### 2. `GET /store/settings` (sudah ada, sesuai)
`data: { is_open, closed_message, pickup_note, payment_info, seller_whatsapp }`
- `payment_info` boleh `null`. Jika ada: `{ bank_name, account_number, account_name, qris_image_url }`.

### 3. `PATCH /admin/store/settings` (sudah ada, ada satu ketidakcocokan)
- Field boleh sebagian. Field di BE: `is_open`, `closed_message` (maks 500), `pickup_note` (maks 1000), `bank_name`, `account_number`, `account_name`, `seller_whatsapp`. Body kosong ditolak.
- **Sudah diselesaikan di FE (8 Des):** FE kini mengirim field datar. Catatan lama: BE meminta `bank_name`, `account_number`, `account_name` sebagai **field datar**. FE mengirim **`payment_info: { bank_name, account_number, account_name }`** (atau `null` jika dikosongkan). Joi di BE menolak key `payment_info` dengan 400 `VALIDATION_ERROR`, jadi simpan info pembayaran dari FE akan gagal. Mohon diputuskan salah satu: FE mengirim field datar (kosong dikirim `""`, BE mengubahnya jadi `null`), atau BE menerima `payment_info` bersarang. Setelah itu kontrak bagian 3 dilengkapi.
- `seller_whatsapp` dinormalkan ke `628xxx`. `''` menjadi `null`.
- Respons: pengaturan toko lengkap (bentuk sama dengan #2). FE tetap mengambil ulang lewat #2.

### 4. `POST /admin/store/qris` (sudah ada, sesuai)
- `multipart/form-data`, field **`image`**.
- Disimpan di bucket `qris`, respons berisi pengaturan toko dengan `payment_info.qris_image_url` (URL publik, jadi bucket harus publik). QRIS lama dihapus setelah yang baru tersimpan.

### 5. `GET /admin/products`
- `data` berupa **array** semua produk, termasuk yang `is_available=false`.
- Item: `id, name, description, image_url, is_available, variants[{ id, name, flavor, pcs_per_box, price }]`.
- `name` varian dibuat server, contoh `"Keju - 10 pcs"`.
- FE belum memakai parameter pencarian (cari di FE). Edit produk memuat dari daftar ini karena belum ada `GET /admin/products/:id`.

### 6. `POST /admin/products`
- `multipart/form-data`: `name` (wajib, maksimal 100), `description`, `is_available`, `image` (opsional), `variants`.
- **`variants` dikirim sebagai string JSON** di dalam multipart: `[{"flavor":"Keju","pcs_per_box":10,"price":30000}]`. Format ini belum tertulis di kontrak, mohon dikonfirmasi.
- Aturan varian: `flavor` wajib (maksimal 50), `pcs_per_box` bilangan bulat minimal 1, `price` bilangan bulat lebih dari 0, kombinasi `flavor` + `pcs_per_box` tidak boleh kembar dalam satu produk, minimal 1 varian.
- Respons: produk yang baru dibuat.

### 7. `PUT /admin/products/:id`
- Jika ada foto baru: multipart (seperti #6). Jika tidak: JSON `{ name, description, is_available, variants }`.
- FE selalu mengirim `name, description, is_available, variants` lengkap dan mengharapkan varian **diganti seluruhnya** (replace). Mohon dikonfirmasi.
- **Toggle ketersediaan di daftar** mengirim JSON `{ "is_available": true|false }` saja, jadi PUT harus menerima body sebagian.

### 8. `DELETE /admin/products/:id`
- Produk yang sudah pernah dipesan: **dinonaktifkan** (soft delete), bukan dihapus. Setelah itu FE memuat ulang daftar.
- Mohon dijelaskan apakah produk yang di-soft-delete masih muncul di #5.

### 9. `GET /admin/orders?status=`
- `status` opsional (salah satu dari 6 status).
- Respons: `data: { "orders": [ ... ], "unread_notification_count": 3 }`.
- Item: `order_code, customer_name, customer_wa, total_amount, status, is_seen, created_at`.
- `unread_notification_count` = jumlah pesanan `MENUNGGU_KONFIRMASI` dengan `is_seen=false`.
- FE memanggil tanpa `status` lalu menyaring, mencari, mengurutkan, dan membagi halaman sendiri. Dipolling tiap 30 detik oleh lonceng.
- Bentuk pembungkus `data.orders[]` ini belum tertulis di kontrak.

### 10. `GET /admin/orders/:order_code`
- **Otomatis menandai `is_seen=true`.**
- Field yang dipakai FE:
  - `order_code, status, customer_name, customer_wa` (lengkap, tidak disamarkan), `notes`, `total_amount`, `created_at`
  - `items[]`: `product_name, variant_name, pcs_per_box, price, box_count, quantity, subtotal`
  - `payment_proof_url` (**`null`** jika belum ada bukti), `payment_proof_uploaded_by` (`BUYER` atau `ADMIN`)
- Field berikut belum ada di kontrak, FE menampilkannya hanya jika ada: `paid_at` (bukti diunggah), `confirmed_at` (Lunas), `processed_at`, `completed_at`, `cancelled_at`, `cancelled_by` (`ADMIN` atau `BUYER`), `cancel_reason`. Alternatif: satu array `status_history: [{ status, at }]`.
- Kontrak bagian 7 masih menulis "alamat" di sini. Seharusnya `notes`.
- Kode tidak ada: 404 `NOT_FOUND`.

### 11. `POST /admin/orders/:order_code/payment-proof`
- `multipart/form-data`, field **`payment_proof`** (sesuai BE; kontrak masih menulis `proof_image`, kontrak perlu diperbarui).
- Hanya dari status `BELUM_DIBAYAR` atau `MENUNGGU_KONFIRMASI` (mengganti bukti lama). Status lain: 409 `INVALID_STATE_TRANSITION`.
- Efek: status jadi `MENUNGGU_KONFIRMASI`, `payment_proof_uploaded_by = ADMIN`, `is_seen = true` (tidak menambah angka lonceng). **Tidak** mengubah ke `LUNAS`.

### 12. `PATCH /admin/orders/:order_code/status`
- Body: `{ "status": "LUNAS" | "DIPROSES" | "SELESAI" | "DIBATALKAN" }`. Untuk batal: `{ "status": "DIBATALKAN", "cancel_reason": "opsional, maks 200 karakter" }`. FE tidak mengirim `cancel_reason` jika kosong.
- Respons: `data: { order_code, status, whatsapp_redirect_url }`. **`whatsapp_redirect_url` wajib ada untuk `LUNAS` dan `SELESAI`** (link `wa.me` ke pembeli dengan template terisi). Tidak ada untuk status lain.
- Aturan:
  - Urutan: `MENUNGGU_KONFIRMASI` → `LUNAS` → `DIPROSES` → `SELESAI`. Tidak boleh lompat.
  - `LUNAS` hanya dari `MENUNGGU_KONFIRMASI` dan wajib ada bukti bayar.
  - `DIBATALKAN` boleh dari `BELUM_DIBAYAR`, `MENUNGGU_KONFIRMASI`, `LUNAS`, `DIPROSES`. Dari `SELESAI` atau `DIBATALKAN`: 409. Status `DIBATALKAN` final.
  - Pelanggaran: 409 `INVALID_STATE_TRANSITION`.

## Hal yang perlu dikonfirmasi

1. **Bentuk body info pembayaran di #3** (FE `payment_info` bersarang atau BE field datar), dan batas `closed_message` 500 serta `pickup_note` 1000 (FE bisa menambah batas yang sama).
2. Nama field upload bukti: `proof_image` (kontrak dan FE admin) atau `payment_proof` (BE pembeli sekarang).
3. Bentuk respons #9: `data.orders[]` + `unread_notification_count`.
4. Format `variants` di multipart (#6, #7) dan semantik PUT (#7: replace atau sebagian).
5. `payment_proof_url`: bucket `payment-proofs` saat ini menyimpan `payment_proof_path`. Jika bucket privat, admin butuh signed URL.
6. Kolom yang belum ada: `is_seen`, `confirmed_at`, `processed_at`, `completed_at`, `cancelled_at`, `cancelled_by`, `cancel_reason`. `payment_proof_uploaded_at` sudah ada, FE memakai nama `paid_at` (salah satu perlu menyesuaikan).
7. Perlu atau tidaknya `cancel_reason` (kontrak bagian 11 no. 4) dan masa berlaku JWT 24 jam.
8. Pembatalan otomatis 24 jam: Project Plan menyebutnya, kontrak tidak. Jika dipakai, `cancelled_by` butuh nilai `SISTEM`.
9. Skema database (tabel dan bucket) belum ada di repo. Mohon dicommit sebagai SQL. Env Node (`SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`) belum ada di `.env.example`, dan cara membuat `ADMIN_PASSWORD_HASH` perlu ditulis supaya tim bisa login.

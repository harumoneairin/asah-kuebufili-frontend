# Kue Bu Fili Home Bakery — Frontend (A26-CS129)

Repositori antarmuka pengguna (pembeli & dashboard admin) untuk sistem pemesanan **Kue Bu Fili Home Bakery**.

> 📄 **Dokumentasi Lengkap API:** Lihat file `API_CONTRACT.md` (v1.1) di repositori backend:  
> [https://github.com/reishasholihah/asah-kuebufili-backend](https://github.com/reishasholihah/asah-kuebufili-backend)

---

## 🛠️ Tech Stack
* **Framework:** React + Vite
* **Styling:** Tailwind CSS & Lucide React (Icons)
* **Routing:** React Router DOM
* **HTTP Client:** Axios (simpan konfigurasi instance Axios di `src/services/`)

---

## 📁 Struktur Folder

```text
├── docs/               # Dokumentasi UI/UX (mockup, wireframe, atau tangkapan layar aplikasi)
└── src/
    ├── assets/         # Aset statis seperti gambar, logo toko, dan ilustrasi
    ├── components/     # Komponen UI reusable (Navbar, Footer, Card Produk, Modal, dll.)
    ├── pages/          # Halaman utama (Katalog, Keranjang, Lacak Pesanan, Dashboard Admin)
    ├── services/       # Konfigurasi Axios & fungsi pemanggilan API backend
    └── utils/          # Fungsi pembantu (format mata uang Rupiah, format tanggal, dll.)
```

---

## 🚀 Cara Menjalankan Project

1. **Clone repositori**
   ```bash
   git clone https://github.com/harumoneairin/asah-kuebufili-frontend.git
   cd asah-kuebufili-frontend
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Konfigurasi Environment**
   Salin file `.env.example` menjadi `.env`, lalu sesuaikan Base URL API backend:
   ```bash
   cp .env.example .env
   ```
4. **Jalankan server development**
   ```bash
   npm run dev
   ```

---

## 📌 Aturan Bisnis & Catatan Penting untuk Frontend

Pastikan logika tampilan mengikuti aturan dari kontrak API berikut:

### 1. Katalog & Varian Produk
* Ada 5 jenis kue utama: **Bolen, Roti Boy, Roti Coklat, Donat, Cake Bolu**.
* Pembeli memilih **Rasa (`flavor`)** dan **Isi per Kotak (`pcs_per_box`)** berdasarkan daftar `variants` pada masing-masing produk.
* **Perhatian:** Tidak semua rasa memiliki opsi isi yang sama (contoh: Bolen *Premium* hanya tersedia `8 pcs`, sedangkan rasa lain `6` atau `10 pcs`). Opsi isi harus menyesuaikan rasa yang dipilih.
* Jika `image_url` produk kosong/`null`, tampilkan gambar *placeholder*.

### 2. Keranjang & Checkout
* **Keranjang dikelola di sisi Frontend** (State / `localStorage`), tidak ada endpoint keranjang di backend.
* Jika pembeli menambahkan pasangan `product_id` + `variant_id` yang sama lebih dari sekali, **gabungkan `box_count`-nya di keranjang** sebelum dikirim ke `POST /orders` (backend akan menolak jika ada item duplikat).
* **Tidak ada fitur ongkir/pengiriman:** Total harga hanya dari produk. Jika `payment_info` di pengaturan toko masih `null`, tampilkan teks placeholder *"Rekening/QRIS menyusul"*.
* Tampilkan `pickup_note` dari pengaturan toko pada halaman nota pesanan.

### 3. Alur Status Pesanan & Pembayaran
* Urutan status pesanan:
  `BELUM_DIBAYAR` → `MENUNGGU_KONFIRMASI` → `LUNAS` → `DIPROSES` → `SELESAI` (atau `DIBATALKAN`).
* **Pembeli** hanya dapat membatalkan pesanan (`PATCH /orders/:order_code/cancel`) selama status masih `BELUM_DIBAYAR` (sebelum mengunggah bukti bayar).
* Setelah mengunggah bukti bayar (`POST /orders/:order_code/payment-proof`), gunakan `contact_seller_url` dari respons API untuk tombol **Hubungi Penjual** (redirect ke WhatsApp).
* Batas unggah gambar (bukti bayar / produk / QRIS): format **JPG/PNG/WEBP**, maksimal **5 MB**.

### 4. Dashboard Admin
* **Notifikasi Lonceng:** Lakukan *polling* ke `GET /admin/orders` setiap **30 detik** untuk memperbarui angka `unread_notification_count`.
* Saat admin membuka detail pesanan (`GET /admin/orders/:order_code`), backend otomatis menandai pesanan tersebut sudah dilihat (`is_seen = true`).
* Saat admin mengubah status pesanan menjadi `LUNAS` atau `SELESAI`, backend mengembalikan `whatsapp_redirect_url` untuk memudahkan admin mengirim konfirmasi ke pembeli via WhatsApp.

---

## 🌿 Aturan Git Workflow
* Jangan melakukan *push* langsung ke branch `main`.
* Buat branch baru untuk setiap fitur/halaman yang dikerjakan (contoh: `feat/katalog-produk`, `feat/keranjang`, `feat/admin-dashboard`).
* Buat **Pull Request** jika fitur sudah selesai dan siap digabungkan.

---

## 🧭 Halaman Admin (progress)

| Route | Halaman | Status |
|---|---|---|
| `/admin/login` | Login Admin | Versi dasar (belum sesuai mockup) |
| `/admin` | Dashboard | ✅ Selesai (mock) |
| `/admin/orders` | Daftar & Detail Pesanan | ✅ Daftar & detail selesai (mock) |
| `/admin/products`, `/new`, `/:id/edit` | Daftar Produk & Detail Produk | ✅ Selesai (mock) |
| `/admin/store-settings` | Pengaturan Toko | ✅ Selesai |

Komponen bersama: `components/admin/` (AdminLayout, Sidebar, NotificationBell, PageHeader) dan `components/ui/` (Card, Field, ToggleSwitch, Toast). Token JWT disimpan di `localStorage` (`utils/auth.js`) dan otomatis dikirim oleh `services/api.js`.

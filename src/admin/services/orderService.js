import api from './api';

// GET /admin/orders?status= -> daftar pesanan + unread_notification_count
export async function getAdminOrders(params = {}) {
  const res = await api.get('/admin/orders', { params })
  return res.data.data
}

// GET /admin/orders/:code -> detail lengkap. Membuka detail menandai pesanan sudah dilihat (is_seen) di BE.
export async function getAdminOrderDetail(code) {
  const res = await api.get(`/admin/orders/${encodeURIComponent(code)}`)
  return res.data.data
}

// PATCH /admin/orders/:code/status -> { order_code, status, whatsapp_redirect_url? }
// Pembatalan: status 'DIBATALKAN' (+ cancel_reason opsional, maks 200 karakter)
export async function updateOrderStatus(code, status, cancelReason) {
  const payload = cancelReason ? { status, cancel_reason: cancelReason } : { status }
  const res = await api.patch(`/admin/orders/${encodeURIComponent(code)}/status`, payload)
  return res.data.data
}

// POST /admin/orders/:code/payment-proof (multipart, field `payment_proof`, sesuai BE) -> unggah bukti atas nama pembeli
// Catatan: kontrak bagian 7 menulis `proof_image`; BE memakai `payment_proof`. Samakan dengan BE bila nanti berubah.
export async function uploadPaymentProof(code, file) {
  const form = new FormData()
  form.append('payment_proof', file)
  const res = await api.post(`/admin/orders/${encodeURIComponent(code)}/payment-proof`, form)
  return res.data.data
}

// Urutan status sesuai alur kontrak (bagian 2)
export const ORDER_STATUSES = ['BELUM_DIBAYAR', 'MENUNGGU_KONFIRMASI', 'LUNAS', 'DIPROSES', 'DIBATALKAN', 'SELESAI']

// Ringkasan jumlah pesanan per status untuk Dashboard.
// Kontrak belum punya endpoint ringkasan, jadi sementara dihitung di FE dari GET /admin/orders.
// Jika BE menambah mis. GET /admin/orders/summary, cukup ganti isi fungsi ini.
export async function getOrderSummary() {
  const data = await getAdminOrders()
  const list = data?.orders ?? data?.items ?? []
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]))
  list.forEach((o) => {
    if (o.status in counts) counts[o.status] += 1
  })
  const unseen = list.filter((o) => o.status === 'MENUNGGU_KONFIRMASI' && o.is_seen === false).length
  return { counts, total: list.length, unseen, unread: data?.unread_notification_count ?? unseen }
}

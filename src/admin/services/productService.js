import api from './api';

// Kontrak: API_CONTRACT.md bagian 5 (Produk)

// GET /admin/products -> semua produk, termasuk yang nonaktif
export async function getAdminProducts() {
  const res = await api.get('/admin/products')
  return res.data.data
}

// Varian dikirim sebagai array di JSON, atau string JSON di dalam multipart.
// (Kontrak belum menjelaskan format varian di multipart: lihat docs/catatan-integrasi-produk.md)
function toFormData({ name, description, is_available, variants, image }) {
  const form = new FormData()
  form.append('name', name)
  form.append('description', description)
  form.append('is_available', String(is_available))
  form.append('variants', JSON.stringify(variants))
  if (image) form.append('image', image)
  return form
}

// POST /admin/products (multipart)
export async function createProduct(payload) {
  const res = await api.post('/admin/products', toFormData(payload))
  return res.data.data
}

// PUT /admin/products/:id (multipart jika ada foto baru, selain itu JSON)
export async function updateProduct(id, payload) {
  const { image, ...json } = payload
  const body = image ? toFormData(payload) : json
  const res = await api.put(`/admin/products/${id}`, body)
  return res.data.data
}

// PUT /admin/products/:id dengan { is_available } saja (toggle di daftar)
export async function setProductAvailability(id, isAvailable) {
  const res = await api.put(`/admin/products/${id}`, { is_available: isAvailable })
  return res.data.data
}

// DELETE /admin/products/:id (sudah pernah dipesan -> server menonaktifkan, bukan menghapus)
export async function deleteProduct(id) {
  const res = await api.delete(`/admin/products/${id}`)
  return res.data.data
}

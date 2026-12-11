import api from './api';

// GET /store/settings (publik)
export async function getStoreSettings() {
  const res = await api.get('/store/settings')
  return res.data.data
}

// PATCH /admin/store/settings (field boleh sebagian)
export async function updateStoreSettings(payload) {
  const res = await api.patch('/admin/store/settings', payload)
  return res.data.data
}

// POST /admin/store/qris (multipart, field `image`)
export async function uploadQris(file) {
  const form = new FormData()
  form.append('image', file)
  const res = await api.post('/admin/store/qris', form)
  return res.data.data
}

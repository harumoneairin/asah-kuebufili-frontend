import axios from 'axios';
import { clearToken, getToken } from '../utils/auth';
import { mockAdapter } from './mockAdapter';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 15000,
})

// Mode demo tanpa backend (lihat mockAdapter.js)
if (import.meta.env.VITE_USE_MOCK === 'true') {
  api.defaults.adapter = mockAdapter
}

// Sertakan JWT admin di setiap request
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 401 (token salah/kedaluwarsa) -> kembali ke halaman login.
// Login yang salah juga 401, jadi biarkan halaman login menangani sendiri.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !isLogin) {
      clearToken()
      window.location.assign('/admin/login')
    }
    return Promise.reject(error)
  },
)

/** Ambil pesan error dari format `{ success:false, error:{ message } }`. */
export function getErrorMessage(error, fallback = 'Terjadi kesalahan. Coba lagi.') {
  if (!error.response) return 'Tidak dapat terhubung ke server. Periksa koneksi internet.'
  return error.response.data?.error?.message || fallback
}

export default api

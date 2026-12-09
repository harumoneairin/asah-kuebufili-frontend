import axios from 'axios';

// Base URL diatur lewat .env (lihat .env.example)
// Catatan: Content-Type tidak dipaksa secara global agar Axios otomatis memakai
// application/json untuk objek biasa dan multipart/form-data (beserta boundary) untuk FormData.
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
    timeout: 15000,
});

export default api;

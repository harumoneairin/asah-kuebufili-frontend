import axios from 'axios';

// Base URL diatur lewat .env (lihat .env.example)
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
});

export default api;

import api from './api';

// POST /auth/login -> { token, expires_in }
export async function login(username, password) {
  const res = await api.post('/auth/login', { username, password })
  return res.data.data
}

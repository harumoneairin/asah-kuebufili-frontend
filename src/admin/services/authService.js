import api from './api'

// POST /auth/login -> { token, expires_in }
export async function login(username, password) {
  const res = await api.post('/auth/login', { username, password })
  return res.data.data
}

// POST /auth/change-password -> { password_changed_at }
export async function changePassword(currentPassword, newPassword) {
  const res = await api.post('/auth/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  })
  return res.data.data
}

// GET /auth/recovery-codes/status -> { remaining_codes, total_codes }
export async function getRecoveryCodesStatus() {
  const res = await api.get('/auth/recovery-codes/status')
  return res.data.data
}

// POST /auth/recovery-codes/generate -> { recovery_codes, total_codes, email_sent, message }
export async function generateRecoveryCodes(currentPassword, email) {
  const trimmedEmail = typeof email === 'string' ? email.trim() : ''
  const payload = { current_password: currentPassword }
  if (trimmedEmail) {
    payload.email = trimmedEmail
  }
  const res = await api.post('/auth/recovery-codes/generate', payload)
  return {
    ...res.data.data,
    message: res.data.message,
  }
}

// POST /auth/reset-password -> { remaining_codes, total_codes, message }
export async function resetPassword(username, recoveryCode, newPassword) {
  const res = await api.post('/auth/reset-password', {
    username,
    recovery_code: recoveryCode,
    new_password: newPassword,
  })
  return {
    ...res.data.data,
    message: res.data.message,
  }
}

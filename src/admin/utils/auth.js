// Penyimpanan token JWT admin (berlaku 24 jam, lihat API_CONTRACT bagian 4)
export const TOKEN_KEY = 'kbf_admin_token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* storage diblokir: sesi hanya berlaku sampai halaman dimuat ulang */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* abaikan */
  }
}

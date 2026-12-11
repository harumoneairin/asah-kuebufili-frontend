export const formatRupiah = (amount) => `Rp${Number(amount).toLocaleString('id-ID')}`

/** "Rp15.000 – Rp25.000", atau satu harga jika semua varian sama, atau null jika belum ada varian. */
export function getPriceRange(variants = []) {
  const prices = variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n))
  if (prices.length === 0) return null
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? formatRupiah(min) : `${formatRupiah(min)} – ${formatRupiah(max)}`
}

const WIB = 'Asia/Jakarta'

/** "22 Nov 2026, 11:20" (WIB) */
export function formatDateTime(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '-'
  const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: WIB })
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: WIB }).replace('.', ':')
  return `${date}, ${time}`
}

/** "YYYY-MM-DD" menurut WIB, untuk membandingkan tanggal tanpa terganggu zona waktu browser */
export function toWibDateKey(input = new Date()) {
  return new Date(input).toLocaleDateString('en-CA', { timeZone: WIB })
}

// Nomor WA: input boleh 08xx / 628xx / +628xx, API menyimpan & mengembalikan 628xxx.

const digitsOnly = (value) => String(value ?? '').replace(/\D/g, '')

/** Valid jika 08xx / 628xx (total 10-14 digit). */
export function isValidWhatsapp(value) {
  const d = digitsOnly(value)
  return /^(08\d{8,11}|628\d{8,11})$/.test(d)
}

/** Nilai yang dikirim ke API: hanya digit (server yang menormalkan ke 628xxx). */
export function cleanWhatsapp(value) {
  return digitsOnly(value)
}

/** Tampilan di form: 628123456789 -> 0812-3456-789 */
export function formatWhatsappDisplay(value) {
  let d = digitsOnly(value)
  if (!d) return ''
  if (d.startsWith('62')) d = `0${d.slice(2)}`
  return d.replace(/(\d{4})(?=\d)/g, '$1-')
}

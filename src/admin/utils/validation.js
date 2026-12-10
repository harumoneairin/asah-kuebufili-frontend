export const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5 MB (API_CONTRACT bagian 1)
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/** Mengembalikan pesan error, atau null jika file valid. */
export function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Format gambar harus JPG, PNG, atau WEBP.'
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return 'Ukuran gambar maksimal 5 MB.'
  }
  return null
}

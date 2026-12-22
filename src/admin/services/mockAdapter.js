// Mode demo tanpa backend: aktif jika VITE_USE_MOCK=true di file .env.
// Semua request Axios dijawab dari memori browser (hilang saat halaman di-refresh).
// HAPUS/NONAKTIFKAN saat backend asli sudah siap.

const state = {
  is_open: true,
  closed_message:
    'Toko sedang tutup. Silakan pesan kembali di jam operasional kami, Senin – Sabtu pukul 08.00 – 17.00.',
  pickup_note:
    'Pesanan dapat diambil langsung di toko atau menggunakan kurir yang dipesan sendiri oleh pembeli seperti GoSend, GrabExpress, dan lainnya.',
  seller_whatsapp: '6281234567890',
  payment_info: { bank_name: 'BCA', account_number: '1234567890', account_name: 'Filiati Nurhayati', qris_image_url: null },
}

const ok = (data, message = 'OK') => ({ success: true, message, data })

function fail(status, code, message) {
  return { status, body: { success: false, error: { code, message, details: [] } } }
}

function normalizeWa(value) {
  const d = String(value).replace(/\D/g, '')
  return d.startsWith('0') ? `62${d.slice(1)}` : d
}


// ---------- Produk (data contoh; pricelist selain Bolen masih placeholder, menyusul dari tim DS) ----------
let seq = 100
const mk = (flavor, pcs_per_box, price) => ({ id: `var-${seq++}`, flavor, pcs_per_box, price })
const products = [
  {
    id: 'prod-001',
    name: 'Bolen',
    description: 'Bolen dengan berbagai pilihan rasa dan ukuran.',
    image_url: null,
    is_available: true,
    variants: [
      ...['Keju', 'Coklat', 'Keju Coklat (Mix)', 'Tape Keju'].flatMap((f) => [mk(f, 10, 30000), mk(f, 6, 18000)]),
      mk('Premium', 8, 35000),
    ],
  },
  { id: 'prod-002', name: 'Roti Boy', description: '', image_url: null, is_available: true, variants: [mk('Original', 6, 12000), mk('Original', 10, 20000), mk('Coklat', 6, 15000)] },
  { id: 'prod-003', name: 'Roti Coklat', description: '', image_url: null, is_available: true, variants: [mk('Coklat', 6, 11000), mk('Coklat', 10, 16000)] },
  { id: 'prod-004', name: 'Donat', description: '', image_url: null, is_available: true, variants: [mk('Gula', 6, 10000), mk('Gula', 10, 15000), mk('Coklat', 6, 11000), mk('Coklat', 10, 15000)] },
  { id: 'prod-005', name: 'Cake Bolu', description: '', image_url: null, is_available: false, variants: [mk('Original', 1, 20000), mk('Original', 2, 40000)] },
]

const withVariantName = (p) => ({
  ...p,
  variants: p.variants.map((v) => ({ ...v, name: `${v.flavor} - ${v.pcs_per_box} pcs` })),
})

function parseProductBody(config) {
  const raw = config.data
  if (raw instanceof FormData) {
    const out = Object.fromEntries(raw.entries())
    if (typeof out.variants === 'string') out.variants = JSON.parse(out.variants)
    if ('is_available' in out) out.is_available = out.is_available === 'true'
    return out
  }
  return typeof raw === 'string' ? JSON.parse(raw || '{}') : raw || {}
}

// Aturan validasi sesuai API_CONTRACT bagian 5
function validateProduct(p) {
  if (!p.name?.trim() || p.name.trim().length > 100) return 'Nama produk wajib diisi (maks. 100 karakter).'
  if (!Array.isArray(p.variants) || p.variants.length < 1) return 'Minimal satu varian.'
  const seen = new Set()
  for (const v of p.variants) {
    if (!v.flavor?.trim() || v.flavor.trim().length > 50) return 'Rasa wajib diisi (maks. 50 karakter).'
    if (!Number.isInteger(v.pcs_per_box) || v.pcs_per_box < 1) return 'Isi per kotak harus bilangan bulat minimal 1.'
    if (!Number.isInteger(v.price) || v.price <= 0) return 'Harga per kotak harus bilangan bulat lebih dari 0.'
    const key = `${v.flavor.trim().toLowerCase()}|${v.pcs_per_box}`
    if (seen.has(key)) return 'Kombinasi rasa dan isi per kotak tidak boleh sama.'
    seen.add(key)
  }
  return null
}

function handleProducts(config, method, url) {
  const match = url.match(/\/admin\/products(?:\/([^/?]+))?$/)
  if (!match) return null
  const id = match[1]
  const index = id ? products.findIndex((p) => p.id === id) : -1
  if (id && index === -1) return fail(404, 'NOT_FOUND', 'Produk tidak ditemukan')

  if (!id && method === 'get') return { status: 200, body: ok(products.map(withVariantName)) }

  if (!id && method === 'post') {
    const body = parseProductBody(config)
    const problem = validateProduct(body)
    if (problem) return fail(400, 'VALIDATION_ERROR', problem)
    const created = {
      id: `prod-${String(products.length + 1).padStart(3, '0')}-${Date.now() % 1000}`,
      name: body.name.trim(),
      description: body.description?.trim() ?? '',
      image_url: body.image instanceof File ? URL.createObjectURL(body.image) : null,
      is_available: body.is_available ?? true,
      variants: body.variants.map((v) => mk(v.flavor.trim(), v.pcs_per_box, v.price)),
    }
    products.push(created)
    return { status: 201, body: ok(withVariantName(created), 'Produk berhasil ditambahkan') }
  }

  if (id && method === 'put') {
    const body = parseProductBody(config)
    const current = products[index]
    const merged = { ...current, ...body, variants: body.variants ?? current.variants }
    const problem = validateProduct(merged)
    if (problem) return fail(400, 'VALIDATION_ERROR', problem)
    products[index] = {
      ...current,
      name: merged.name.trim(),
      description: merged.description?.trim() ?? '',
      is_available: merged.is_available,
      image_url: body.image instanceof File ? URL.createObjectURL(body.image) : current.image_url,
      variants: body.variants
        ? body.variants.map((v) => ({ id: v.id ?? `var-${seq++}`, flavor: v.flavor.trim(), pcs_per_box: v.pcs_per_box, price: v.price }))
        : current.variants,
    }
    return { status: 200, body: ok(withVariantName(products[index]), 'Produk berhasil diubah') }
  }

  if (id && method === 'delete') {
    products.splice(index, 1)
    return { status: 200, body: ok({ id, deleted_type: 'hard_delete' }, 'Produk berhasil dihapus') }
  }
  return null
}

// Pesanan palsu untuk Dashboard: jumlah per status dibuat berbeda-beda agar mudah dicek
const ORDER_COUNTS = { BELUM_DIBAYAR: 10, MENUNGGU_KONFIRMASI: 8, LUNAS: 6, DIPROSES: 18, DIBATALKAN: 8, SELESAI: 75 }
const NAMES = ['Yoga Prasetya', 'Rizky Maulana', 'Nadia Putri', 'Dimas Saputra', 'Rani Amelia', 'Siska Maharani', 'Budi Santoso', 'Tia Lestari', 'Alif Pratama', 'Mela Anggraini', 'Dewi Rahayu', 'Anisa Zahra', 'Rizal Hakim', 'Bima Saputra']
// Contoh isi pesanan (nama produk, varian, isi per kotak, harga per kotak)
const CATALOG = [
  { product_name: 'Bolen', variant_name: 'Cokelat - 10 pcs', flavor: 'Cokelat', pcs_per_box: 10, price: 30000 },
  { product_name: 'Roti Boy', variant_name: 'Original - 5 pcs', flavor: 'Original', pcs_per_box: 5, price: 15000 },
  { product_name: 'Donat', variant_name: 'Cokelat - 6 pcs', flavor: 'Cokelat', pcs_per_box: 6, price: 18000 },
  { product_name: 'Bolen', variant_name: 'Keju - 10 pcs', flavor: 'Keju', pcs_per_box: 10, price: 32000 },
  { product_name: 'Roti Coklat', variant_name: 'Keju - 5 pcs', flavor: 'Keju', pcs_per_box: 5, price: 16000 },
]
const NOTES = ['Tolong disiapkan sebelum jam 17.00 ya, saya mau ambil sore ini. Kalau ada kendala kabari saya lewat WhatsApp, terima kasih.', '', 'Tolong dibungkus rapi ya.']
const MIN = 60000
const iso = (ms) => new Date(ms).toISOString()

let orderSeq = 0
const orders = Object.entries(ORDER_COUNTS)
  .flatMap(([status, total]) =>
    Array.from({ length: total }, (_, i) => {
      const n = orderSeq++
      // tanggal tersebar mundur dari 22 Nov 2026 (acak tapi tetap), jam 08-17 WIB
      const slot = (n * 47) % 125 // acak tapi tetap, agar status bercampur menurut tanggal
      const createdMs = Date.UTC(2026, 10, 22, 3, 0) - (slot * 7 + (slot % 5) * 3) * 3600e3
      const created = new Date(createdMs)
      const items = Array.from({ length: 1 + (n % 3) }, (_, k) => {
        const item = CATALOG[(n + k * 3) % CATALOG.length]
        const box_count = 1 + ((n + k) % 4)
        return { ...item, box_count, quantity: box_count * item.pcs_per_box, subtotal: item.price * box_count }
      })
      const cancelledBy = status === 'DIBATALKAN' ? (n % 2 ? 'ADMIN' : 'BUYER') : null
      const hasProof = status !== 'BELUM_DIBAYAR' && cancelledBy !== 'BUYER'
      const confirmed = ['LUNAS', 'DIPROSES', 'SELESAI'].includes(status)
      return {
        order_code: `KBF-${created.toISOString().slice(2, 10).replace(/-/g, '')}-${String.fromCharCode(65 + (n % 26))}${(n * 37) % 9}${String.fromCharCode(75 + (n % 12))}${n % 10}`,
        customer_name: NAMES[n % NAMES.length],
        customer_wa: `62812${String(34567890 + n * 13).padStart(8, "0")}`,
        notes: NOTES[n % NOTES.length],
        items,
        total_amount: items.reduce((sum, it) => sum + it.subtotal, 0),
        status,
        is_seen: status !== 'MENUNGGU_KONFIRMASI' || i >= 3, // 3 pesanan menunggu konfirmasi belum dibuka
        created_at: created.toISOString(),
        // Jejak waktu & pembatalan (diusulkan; belum ada di kontrak)
        paid_at: hasProof ? iso(createdMs + 8 * MIN) : null,
        confirmed_at: confirmed ? iso(createdMs + 25 * MIN) : null,
        processed_at: ['DIPROSES', 'SELESAI'].includes(status) ? iso(createdMs + 80 * MIN) : null,
        completed_at: status === 'SELESAI' ? iso(createdMs + 20 * 60 * MIN) : null,
        cancelled_at: cancelledBy ? iso(createdMs + (cancelledBy === 'ADMIN' ? 150 : 28) * MIN) : null,
        cancelled_by: cancelledBy,
        payment_proof_uploaded_by: hasProof ? (n % 5 === 0 ? 'ADMIN' : 'BUYER') : null,
        proof_url: null, // diisi saat unggah di mock; jika kosong dibuat gambar contoh
      }
    }),
  )
  .sort((x, y) => y.created_at.localeCompare(x.created_at))

// Gambar bukti transfer contoh (SVG)
const proofImage = (amount) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="520"><rect width="360" height="520" fill="#fff"/><text x="180" y="90" font-family="Arial" font-size="34" font-weight="700" fill="#0a5cb8" text-anchor="middle">BCA</text><circle cx="180" cy="190" r="42" fill="#16a34a"/><path d="M158 190l16 16 30-34" stroke="#fff" stroke-width="9" fill="none"/><text x="180" y="280" font-family="Arial" font-size="22" fill="#16a34a" text-anchor="middle">Transfer Berhasil</text><text x="180" y="330" font-family="Arial" font-size="28" font-weight="700" text-anchor="middle">Rp${Number(amount).toLocaleString('id-ID')}</text></svg>`,
  )}`

const toDetail = (o) => ({
  ...structuredClone(o),
  proof_url: undefined,
  payment_proof_url: o.paid_at ? o.proof_url || proofImage(o.total_amount) : null,
})
const toListItem = (o) => ({
  order_code: o.order_code,
  customer_name: o.customer_name,
  customer_wa: o.customer_wa,
  total_amount: o.total_amount,
  status: o.status,
  is_seen: o.is_seen,
  created_at: o.created_at,
})

const waLink = (order, text) => `https://wa.me/${order.customer_wa}?text=${encodeURIComponent(text)}`

// Alur status (kontrak bagian 2): berurutan, tidak boleh lompat; batal dari 4 status awal
const NEXT_STATUS = { MENUNGGU_KONFIRMASI: 'LUNAS', LUNAS: 'DIPROSES', DIPROSES: 'SELESAI' }
const CANCELLABLE = ['BELUM_DIBAYAR', 'MENUNGGU_KONFIRMASI', 'LUNAS', 'DIPROSES']

function handleOrders(config, method, url, body) {
  const match = url.match(/\/admin\/orders\/([^/]+)(\/status|\/payment-proof)?$/)
  if (!match) return null
  const order = orders.find((o) => o.order_code === decodeURIComponent(match[1]))
  if (!order) return fail(404, 'NOT_FOUND', 'Pesanan tidak ditemukan')
  const now = iso(Date.now())

  if (!match[2] && method === 'get') {
    order.is_seen = true // membuka detail menandai sudah dilihat
    return { status: 200, body: ok(toDetail(order)) }
  }

  if (match[2] === '/status' && method === 'patch') {
    const target = body?.status
    if (target === 'DIBATALKAN') {
      if (!CANCELLABLE.includes(order.status)) return fail(409, 'INVALID_STATE_TRANSITION', 'Pesanan ini tidak dapat dibatalkan')
      const reason = String(body?.cancel_reason ?? '').trim()
      if (reason.length > 200) return fail(400, 'VALIDATION_ERROR', 'Alasan maksimal 200 karakter')
      Object.assign(order, { status: 'DIBATALKAN', cancelled_at: now, cancelled_by: 'ADMIN', cancel_reason: reason || null })
      return { status: 200, body: ok({ order_code: order.order_code, status: order.status }, 'Pesanan dibatalkan') }
    }
    if (NEXT_STATUS[order.status] !== target) return fail(409, 'INVALID_STATE_TRANSITION', 'Status tidak boleh melompat')
    if (target === 'LUNAS' && !order.paid_at) return fail(409, 'INVALID_STATE_TRANSITION', 'Bukti pembayaran belum ada')
    order.status = target
    if (target === 'LUNAS') order.confirmed_at = now
    if (target === 'DIPROSES') order.processed_at = now
    if (target === 'SELESAI') order.completed_at = now
    const result = { order_code: order.order_code, status: target }
    if (target === 'LUNAS') result.whatsapp_redirect_url = waLink(order, `Halo ${order.customer_name}, pembayaran pesanan ${order.order_code} sudah kami terima. Pesanan akan segera diproses. Terima kasih!`)
    if (target === 'SELESAI') result.whatsapp_redirect_url = waLink(order, `Halo ${order.customer_name}, pesanan ${order.order_code} sudah selesai dan siap diambil. Terima kasih!`)
    return { status: 200, body: ok(result, 'Status pesanan diperbarui') }
  }

  if (match[2] === '/payment-proof' && method === 'post') {
    if (!['BELUM_DIBAYAR', 'MENUNGGU_KONFIRMASI'].includes(order.status)) return fail(409, 'INVALID_STATE_TRANSITION', 'Bukti pembayaran tidak dapat diunggah pada status ini')
    const file = body?.get?.('payment_proof')
    if (!file) return fail(400, 'VALIDATION_ERROR', 'Gambar bukti pembayaran wajib diunggah')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return fail(415, 'UNSUPPORTED_FILE_TYPE', 'Format gambar harus JPG, PNG, atau WEBP')
    if (file.size > 5 * 1024 * 1024) return fail(413, 'PAYLOAD_TOO_LARGE', 'Ukuran gambar maksimal 5 MB')
    Object.assign(order, { status: 'MENUNGGU_KONFIRMASI', paid_at: now, payment_proof_uploaded_by: 'ADMIN', is_seen: true, proof_url: URL.createObjectURL(file) })
    return { status: 200, body: ok({ order_code: order.order_code, status: order.status }, 'Bukti pembayaran diunggah') }
  }
  return null
}

function handle(config) {
  const method = (config.method || 'get').toLowerCase()
  const url = config.url || ''
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data

  if (url.endsWith('/auth/login') && method === 'post') {
    if (!body?.username || !body?.password) return fail(401, 'UNAUTHORIZED', 'Username atau kata sandi salah')
    return { status: 200, body: ok({ token: 'mock-token', expires_in: 86400 }, 'Login berhasil') }
  }

  if (url.endsWith('/auth/change-password') && method === 'post') {
    if (!body?.current_password || !body?.new_password || body.new_password.length < 8) {
      return fail(400, 'VALIDATION_ERROR', 'Data ganti kata sandi tidak valid')
    }
    if (body.current_password === body.new_password) {
      return fail(400, 'VALIDATION_ERROR', 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini')
    }
    return { status: 200, body: ok({ password_changed_at: new Date().toISOString() }, 'Kata sandi berhasil diperbarui') }
  }

  if (url.endsWith('/auth/recovery-codes/status') && method === 'get') {
    return { status: 200, body: ok({ remaining_codes: state.mock_remaining_codes ?? 8, total_codes: 8 }) }
  }

  if (url.endsWith('/auth/recovery-codes/generate') && method === 'post') {
    if (!body?.current_password) return fail(400, 'VALIDATION_ERROR', 'Data permintaan recovery codes tidak valid')
    const codes = ['K7M9-P4W2', '8H3N-Q6R5', 'T4X7-B9C3', 'M2V8-D5J6', 'R9K4-W3F7', 'Y6N2-H8P5', 'C5Q7-Z4M9', 'G3J8-V6T2']
    state.mock_remaining_codes = 8
    const emailSent = Boolean(body?.email)
    return {
      status: 200,
      body: ok(
        { recovery_codes: codes, total_codes: 8, email_sent: emailSent },
        emailSent
          ? 'Recovery codes berhasil dibuat dan dikirim ke email'
          : 'Recovery codes berhasil dibuat. Simpan kode ini karena hanya ditampilkan satu kali',
      ),
    }
  }

  if (url.endsWith('/auth/reset-password') && method === 'post') {
    if (!body?.username || !body?.recovery_code || !body?.new_password || body.new_password.length < 8) {
      return fail(400, 'VALIDATION_ERROR', 'Data reset kata sandi tidak valid')
    }
    state.mock_remaining_codes = Math.max(0, (state.mock_remaining_codes ?? 8) - 1)
    return {
      status: 200,
      body: ok(
        { remaining_codes: state.mock_remaining_codes, total_codes: 8 },
        'Kata sandi berhasil direset. Silakan login dengan kata sandi baru',
      ),
    }
  }

  if (url.endsWith('/store/settings') && method === 'get') {
    return { status: 200, body: ok(structuredClone(state)) }
  }

  if (url.endsWith('/admin/store/settings') && method === 'patch') {
    // Meniru BE: info pembayaran berupa field datar; key yang tidak dikenal (mis. payment_info) ditolak 400
    const { bank_name, account_number, account_name, seller_whatsapp: wa, ...rest } = body || {}
    const known = ['is_open', 'closed_message', 'pickup_note']
    if (Object.keys(rest).some((k) => !known.includes(k))) return fail(400, 'VALIDATION_ERROR', 'Data pengaturan toko tidak valid')
    if (rest.closed_message && rest.closed_message.length > 500) return fail(400, 'VALIDATION_ERROR', 'Data pengaturan toko tidak valid')
    if (rest.pickup_note && rest.pickup_note.length > 1000) return fail(400, 'VALIDATION_ERROR', 'Data pengaturan toko tidak valid')
    Object.assign(state, rest)
    if (wa !== undefined) state.seller_whatsapp = normalizeWa(wa)
    if (bank_name !== undefined) state.payment_info.bank_name = bank_name
    if (account_number !== undefined) state.payment_info.account_number = account_number
    if (account_name !== undefined) state.payment_info.account_name = account_name
    return { status: 200, body: ok(structuredClone(state), 'Pengaturan toko berhasil diubah') }
  }

  if (url.endsWith('/admin/store/qris') && method === 'post') {
    const file = body?.get?.('image')
    if (!file) return fail(400, 'VALIDATION_ERROR', 'Gambar QRIS wajib diunggah')
    state.payment_info.qris_image_url = URL.createObjectURL(file)
    return { status: 200, body: ok({ qris_image_url: state.payment_info.qris_image_url }, 'QRIS berhasil diunggah') }
  }

  const orderResult = handleOrders(config, method, url, body)
  if (orderResult) return orderResult

  if (url.includes('/admin/orders') && method === 'get') {
    const status = config.params?.status
    const list = status ? orders.filter((o) => o.status === status) : orders
    // Lonceng = pesanan MENUNGGU_KONFIRMASI yang belum dibuka (is_seen=false), sesuai kontrak
    const unread = orders.filter((o) => o.status === 'MENUNGGU_KONFIRMASI' && !o.is_seen).length
    return { status: 200, body: ok({ orders: list.map(toListItem), unread_notification_count: unread }) }
  }

  const productResult = handleProducts(config, method, url)
  if (productResult) return productResult

  return fail(404, 'NOT_FOUND', 'Endpoint mock belum tersedia')
}

export function mockAdapter(config) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const { status, body } = handle(config)
      const response = { data: body, status, statusText: String(status), headers: {}, config, request: {} }
      if (status >= 200 && status < 300) resolve(response)
      else reject(Object.assign(new Error(`Mock ${status}`), { response, config, isAxiosError: true }))
    }, 350)
  })
}

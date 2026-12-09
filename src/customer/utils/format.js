// Konstanta statis toko yang tidak disimpan di tabel store_settings backend
// (Maps, IG, TikTok, alamat fisik, serta fallback nomor WA jika API belum merespons)
export const STORE = {
    mapsUrl: 'https://maps.app.goo.gl/jJq61Y9PhBJYCiw7A',
    whatsappUrl: 'https://wa.me/6281334072916',
    whatsappLabel: '0813 3407 2916',
    instagramUrl: 'https://www.instagram.com/kuebufili/',
    tiktokUrl: 'https://www.tiktok.com/@kue_bufili',
    addressLine1: 'Griya Benowo Indah Blk. H No.25',
    addressLine2: 'Kec. Pakal, Surabaya, Jawa Timur',
};

// Regex disamakan persis dengan asah-kuebufili-backend/src/utils/orderHelper.js
export const WA_PATTERN = /^(\+628|628|08)[0-9]{7,12}$/;
export const ORDER_CODE_REGEX = /^KBF-\d{6}-[A-Z0-9]{4}$/i;
export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (sesuai middleware/upload.js)
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ORDER_STATUS_META = {
    BELUM_DIBAYAR: {
        label: 'Belum Dibayar',
        badgeClass: 'bg-butter text-ink border-ink',
        description:
            'Silakan lakukan pembayaran sesuai nominal total, lalu unggah bukti bayar di halaman ini.',
    },
    MENUNGGU_KONFIRMASI: {
        label: 'Menunggu Konfirmasi',
        badgeClass: 'bg-sand text-ink border-ink',
        description:
            'Bukti pembayaran sudah diterima dan sedang diperiksa oleh penjual.',
    },
    LUNAS: {
        label: 'Lunas',
        badgeClass: 'bg-emerald-100 text-emerald-950 border-emerald-900',
        description:
            'Pembayaran telah dikonfirmasi lunas. Pesananmu segera masuk antrean produksi.',
    },
    DIPROSES: {
        label: 'Sedang Diproses',
        badgeClass: 'bg-amber-100 text-amber-950 border-amber-900',
        description: 'Kue pesananmu sedang disiapkan oleh tim Kue Bu Fili.',
    },
    SELESAI: {
        label: 'Selesai',
        badgeClass: 'bg-emerald-200 text-emerald-950 border-emerald-950',
        description: 'Pesanan sudah selesai. Terima kasih telah memesan di Kue Bu Fili!',
    },
    DIBATALKAN: {
        label: 'Dibatalkan',
        badgeClass: 'bg-red-100 text-red-900 border-red-800',
        description: 'Pesanan ini telah dibatalkan.',
    },
};

export function formatRupiah(value) {
    return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

export function getMinPrice(product) {
    const prices = (product?.variants ?? []).map((variant) => Number(variant.price || 0));
    if (prices.length === 0) return 0;
    return Math.min(...prices);
}

/**
 * Angka-angka ringkas katalog yang dihitung langsung dari data produk API (bukan mock).
 * Mengembalikan null bila produk belum termuat atau belum memiliki varian.
 */
export function getCatalogFacts(products = []) {
    if (!Array.isArray(products) || products.length === 0) {
        return null;
    }

    const variants = products.flatMap((product) => product?.variants ?? []);
    if (variants.length === 0) {
        return null;
    }

    const pcs = variants.map((variant) => variant.pcs_per_box);
    const prices = variants.map((variant) => variant.price);

    return {
        productCount: products.length,
        variantCount: variants.length,
        minPrice: Math.min(...prices),
        minPcs: Math.min(...pcs),
        maxPcs: Math.max(...pcs),
    };
}

export function normalizeWhatsapp(phone = '') {
    let cleaned = String(phone).trim().replace(/[\s-]/g, '');
    if (cleaned.startsWith('+62')) {
        cleaned = cleaned.slice(1);
    } else if (cleaned.startsWith('08')) {
        cleaned = `62${cleaned.slice(1)}`;
    }
    return cleaned;
}

export function buildWhatsappUrl(phone, message = '') {
    const normalized = normalizeWhatsapp(phone);
    if (!normalized) return STORE.whatsappUrl;
    const query = message ? `?text=${encodeURIComponent(message)}` : '';
    return `https://wa.me/${normalized}${query}`;
}

export function formatWhatsappLabel(phone) {
    const normalized = normalizeWhatsapp(phone);
    if (!normalized) return STORE.whatsappLabel;
    const local = normalized.startsWith('62') ? `0${normalized.slice(2)}` : normalized;
    return local.replace(/(\d{4})(\d{4})(\d+)/, '$1 $2 $3');
}

export function formatDateTimeId(isoString) {
    if (!isoString) return '—';
    try {
        return new Date(isoString).toLocaleString('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    } catch {
        return isoString;
    }
}

const RECENT_ORDERS_KEY = 'kuebufili_recent_orders';

export function getRecentOrderCodes() {
    try {
        const raw = localStorage.getItem(RECENT_ORDERS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed)
            ? parsed.filter((code) => typeof code === 'string' && ORDER_CODE_REGEX.test(code))
            : [];
    } catch {
        return [];
    }
}

export function saveRecentOrderCode(orderCode) {
    if (!orderCode || !ORDER_CODE_REGEX.test(orderCode)) return;
    try {
        const upper = orderCode.toUpperCase();
        const existing = getRecentOrderCodes().filter((c) => c !== upper);
        const updated = [upper, ...existing].slice(0, 5);
        localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(updated));
    } catch {
        // Abaikan jika storage penuh / private mode
    }
}

import api from './api';

/**
 * GET /store/settings
 * Mengembalikan { is_open, closed_message, pickup_note, payment_info, seller_whatsapp }
 */
export async function getStoreSettings() {
    const response = await api.get('/store/settings');
    return response.data?.data ?? null;
}

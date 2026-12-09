import api from './api';

/**
 * POST /orders
 * @param {{customer_name: string, customer_wa: string, notes?: string}} customer
 * @param {Array} cart item keranjang dari CartContext
 */
export async function createOrder(customer, cart) {
    const trimmedNotes = customer.notes?.trim() ?? '';
    const payload = {
        customer_name: customer.customer_name.trim(),
        customer_wa: customer.customer_wa.trim().replace(/[\s-]/g, ''),
        notes: trimmedNotes,
        items: cart.map((item) => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            box_count: item.box_count,
        })),
    };

    const response = await api.post('/orders', payload);
    return response.data.data;
}

/**
 * GET /orders/:order_code
 * Cek status dan rincian nota pesanan publik (nomor WA tersamar).
 */
export async function getOrderByCode(orderCode) {
    const code = encodeURIComponent(orderCode.trim().toUpperCase());
    const response = await api.get(`/orders/${code}`);
    return response.data.data;
}

/**
 * POST /orders/:order_code/payment-proof
 * Penting: di backend (src/routes/orders.js), nama field Multer adalah 'payment_proof'
 * dan field URL WhatsApp pada respons adalah 'whatsapp_url'.
 */
export async function uploadPaymentProof(orderCode, file) {
    const code = encodeURIComponent(orderCode.trim().toUpperCase());
    const formData = new FormData();
    formData.append('payment_proof', file);

    const response = await api.post(`/orders/${code}/payment-proof`, formData);
    return response.data.data;
}

/**
 * PATCH /orders/:order_code/cancel
 * Pembeli hanya bisa membatalkan pesanan saat status masih BELUM_DIBAYAR.
 */
export async function cancelOrder(orderCode) {
    const code = encodeURIComponent(orderCode.trim().toUpperCase());
    const response = await api.patch(`/orders/${code}/cancel`);
    return response.data.data;
}

import api from './api';

/**
 * POST /orders
 * @param {{customer_name: string, customer_wa: string, notes?: string}} customer
 * @param {Array} cart item keranjang dari CartContext
 * @returns data pesanan (order_code, status, total_amount, ...)
 */
export async function createOrder(customer, cart) {
    const payload = {
        customer_name: customer.customer_name.trim(),
        customer_wa: customer.customer_wa.trim(),
        notes: customer.notes.trim(),
        items: cart.map((item) => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            box_count: item.box_count,
        })),
    };

    const response = await api.post('/orders', payload);
    return response.data.data;
}

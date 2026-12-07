import api from './api';

/**
 * GET /products?search=
 * Hanya mengembalikan produk dengan is_available = true dari Supabase.
 */
export async function getProducts(search = '') {
    const params = search.trim() ? { search: search.trim() } : {};
    const response = await api.get('/products', { params });
    return response.data?.data ?? [];
}

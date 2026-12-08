import { mockProducts } from '../data/mockProducts';

export const STORE = {
    mapsUrl: 'https://maps.app.goo.gl/jJq61Y9PhBJYCiw7A',
    whatsappUrl: 'https://wa.me/6281334072916',
    whatsappLabel: '0813 3407 2916',
    instagramUrl: 'https://www.instagram.com/kuebufili/',
    tiktokUrl: 'https://www.tiktok.com/@kue_bufili',
    addressLine1: 'Griya Benowo Indah Blk. H No.25',
    addressLine2: 'Kec. Pakal, Surabaya, Jawa Timur',
};

export function formatRupiah(value) {
    return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

export function getMinPrice(product) {
    return Math.min(...product.variants.map((variant) => variant.price));
}

/** Angka-angka ringkas yang dihitung langsung dari data menu. */
export function getCatalogFacts() {
    const variants = mockProducts.flatMap((product) => product.variants);
    const pcs = variants.map((variant) => variant.pcs_per_box);

    return {
        productCount: mockProducts.length,
        variantCount: variants.length,
        minPrice: Math.min(...variants.map((variant) => variant.price)),
        minPcs: Math.min(...pcs),
        maxPcs: Math.max(...pcs),
    };
}

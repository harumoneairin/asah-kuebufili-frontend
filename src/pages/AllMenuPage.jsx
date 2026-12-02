import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, UtensilsCrossed } from 'lucide-react';
import { mockProducts } from '../data/mockProducts';
import { useCart } from '../contexts/CartContext';
import { formatRupiah } from '../utils/format';
import CartPopup from '../components/customer/CartPopup';

const ALL_MENUS = mockProducts.map((product) => ({
    ...product,
    category:
        product.category || (product.id === 'prod-001' ? 'Pastri & Bolen' : 'Roti Manis'),
}));

const CATEGORIES = ['Semua', 'Pastri & Bolen', 'Roti Manis', 'Donat & Bolu'];

function countFor(category) {
    return category === 'Semua'
        ? ALL_MENUS.length
        : ALL_MENUS.filter((item) => item.category === category).length;
}

export function AllMenuPage() {
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const { addToCart } = useCart();

    const visibleMenus =
        activeCategory === 'Semua'
            ? ALL_MENUS
            : ALL_MENUS.filter((item) => item.category === activeCategory);

    return (
        <section className="px-5 pb-24 pt-10 sm:px-8 lg:px-12 lg:pt-14">
            <div className="mx-auto max-w-[1280px]">
                {/* ---------- Kepala halaman ---------- */}
                <Link
                    to="/"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/65 transition-colors hover:text-ink"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Beranda
                </Link>

                <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
                    <h1 className="font-display text-5xl font-semibold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:col-span-8 lg:text-[6.5rem]">
                        Lihat seluruh menu
                    </h1>
                    <p className="max-w-sm text-ink/60 lg:col-span-4 lg:pb-3">
                        Pilih kue dan roti, tentukan varian rasa dan jumlah kotak, lalu masukkan ke
                        keranjang belanja.
                    </p>
                </div>

                {/* ---------- Filter kategori: gaya tab, bukan pil ---------- */}
                <div
                    className="mt-14 flex gap-7 overflow-x-auto border-b-[1.5px] border-ink [scrollbar-width:none]"
                    role="tablist"
                    aria-label="Kategori menu"
                >
                    {CATEGORIES.map((category) => {
                        const isActive = activeCategory === category;
                        return (
                            <button
                                key={category}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveCategory(category)}
                                className={`relative -mb-[1.5px] shrink-0 cursor-pointer whitespace-nowrap border-b-4 pb-3 pt-1 text-sm font-bold transition-colors ${
                                    isActive
                                        ? 'border-butter text-ink'
                                        : 'border-transparent text-ink/45 hover:text-ink'
                                }`}
                            >
                                {category}
                                <sup className="ml-1 text-[0.65rem] font-semibold text-ink/40">
                                    {countFor(category)}
                                </sup>
                            </button>
                        );
                    })}
                </div>

                {/* ---------- Daftar menu ala menu cetak ---------- */}
                <ol className="divide-y divide-ink/15">
                    {visibleMenus.map((product, index) => {
                        const flipped = index % 2 === 1;

                        return (
                            <li
                                key={product.id}
                                className="animate-rise grid gap-8 py-12 lg:grid-cols-12 lg:gap-x-12 lg:py-16"
                                style={{ animationDelay: `${index * 70}ms` }}
                            >
                                {/* Foto */}
                                <div
                                    className={`relative lg:col-span-5 ${
                                        flipped ? 'lg:order-2 lg:col-start-8' : ''
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedProduct(product)}
                                        className={`group block w-full cursor-pointer overflow-hidden rounded-[6px] bg-sand ${
                                            flipped ? 'aspect-[4/3]' : 'aspect-[5/4]'
                                        }`}
                                        aria-label={`Pilih varian ${product.name}`}
                                    >
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <span className="grid h-full w-full place-items-center text-ink/30">
                                                <UtensilsCrossed className="h-10 w-10" />
                                            </span>
                                        )}
                                    </button>
                                    <span
                                        className={`outline-num pointer-events-none absolute -top-8 text-[4.5rem] ${
                                            flipped ? '-right-2 lg:-right-5' : '-left-2 lg:-left-5'
                                        }`}
                                        aria-hidden="true"
                                    >
                                        {String(ALL_MENUS.indexOf(product) + 1).padStart(2, '0')}
                                    </span>
                                </div>

                                {/* Teks & varian */}
                                <div
                                    className={`flex flex-col lg:col-span-6 ${
                                        flipped ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-7'
                                    }`}
                                >
                                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/45">
                                        {product.category}
                                    </p>
                                    <h2 className="font-display mt-3 text-4xl font-semibold leading-none tracking-[-0.035em] sm:text-5xl">
                                        {product.name}
                                    </h2>
                                    <p className="mt-4 max-w-lg leading-relaxed text-ink/60">
                                        {product.description}
                                    </p>

                                    <ul className="mt-8 max-w-lg space-y-3">
                                        {product.variants.map((variant) => (
                                            <li key={variant.id} className="flex items-baseline gap-2 text-[0.95rem]">
                                                <span className="font-semibold">{variant.flavor}</span>
                                                <span className="text-sm text-ink/45">
                                                    <strong>{variant.pcs_per_box}</strong> pcs
                                                </span>
                                                <span className="leader" aria-hidden="true" />
                                                <span className="font-bold tabular-nums">
                                                    {formatRupiah(variant.price)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="mt-9">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedProduct(product)}
                                            className="btn-primary"
                                            aria-label={`Tambah ${product.name} ke keranjang`}
                                        >
                                            <Plus className="h-[18px] w-[18px]" strokeWidth={2.4} />
                                            Pilih & tambah ke keranjang
                                        </button>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ol>

                {visibleMenus.length === 0 && (
                    <p className="py-20 text-center text-ink/50">Belum ada menu di kategori ini.</p>
                )}
            </div>

            {selectedProduct && (
                <CartPopup
                    key={selectedProduct.id}
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onConfirm={(product, variant, boxes) => {
                        addToCart(product, variant, boxes);
                        setSelectedProduct(null);
                    }}
                />
            )}
        </section>
    );
}

export default AllMenuPage;

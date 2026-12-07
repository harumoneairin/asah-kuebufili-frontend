import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, UtensilsCrossed, RefreshCw } from 'lucide-react';
import { useProducts } from '../../contexts/ProductContext';
import { useCart } from '../../contexts/CartContext';
import { formatRupiah, getMinPrice } from '../../utils/format';
import CartPopup from './CartPopup';

const LAYOUT = [
    { image: 'aspect-[5/4] lg:aspect-[6/5]', title: 'text-4xl sm:text-5xl', wrap: '' },
    { image: 'aspect-[16/11]', title: 'text-3xl', wrap: '' },
    { image: 'aspect-square sm:aspect-[4/3]', title: 'text-3xl', wrap: 'lg:ml-16' },
];

function FeaturedCard({ product, index, onAdd }) {
    const layout = LAYOUT[index] ?? LAYOUT[1];
    const variants = product.variants ?? [];
    const firstVariant = variants[0];
    const flavorCount = new Set(variants.map((variant) => variant.flavor)).size;

    return (
        <article className={`group relative ${layout.wrap}`}>
            <span
                className="outline-num pointer-events-none absolute -left-2 -top-9 z-10 text-[4.5rem] sm:-left-5 sm:text-[5.5rem]"
                aria-hidden="true"
            >
                0{index + 1}
            </span>

            <button
                type="button"
                onClick={() => onAdd(product)}
                className={`relative block w-full cursor-pointer overflow-hidden rounded-[6px] bg-sand ${layout.image}`}
                aria-label={`Pilih varian ${product.name}`}
            >
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                    />
                ) : (
                    <span className="grid h-full w-full place-items-center text-ink/30">
                        <UtensilsCrossed className="h-10 w-10" />
                    </span>
                )}
            </button>

            <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-3">
                <div>
                    <h3 className={`font-display font-semibold leading-none tracking-[-0.03em] ${layout.title}`}>
                        {product.name}
                    </h3>
                    {product.description && (
                        <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-ink/60">
                            {product.description}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => onAdd(product)}
                    className="row-span-2 grid h-12 w-12 cursor-pointer place-items-center self-start rounded-full border-[1.5px] border-ink transition-colors hover:bg-butter"
                    aria-label={`Tambah ${product.name} ke keranjang`}
                >
                    <Plus className="h-5 w-5" strokeWidth={2.2} />
                </button>

                {firstVariant && (
                    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                        <span className="font-bold">
                            <span className="mr-1.5 text-[0.68rem] uppercase tracking-[0.16em] text-ink/45">
                                mulai
                            </span>
                            <span className="bg-butter px-1.5 py-0.5">
                                {formatRupiah(getMinPrice(product))}
                            </span>
                        </span>
                        <span className="text-ink/45">
                            {flavorCount > 1 ? `${flavorCount} pilihan rasa` : firstVariant.flavor} ·{' '}
                            <strong>{firstVariant.pcs_per_box} pcs/box</strong>
                        </span>
                    </p>
                )}
            </div>
        </article>
    );
}

export function FeaturedProducts() {
    const [selectedProduct, setSelectedProduct] = useState(null);
    const { products, isLoading, error, refetch } = useProducts();
    const { addToCart } = useCart();

    const featuredProducts = products.slice(0, 3);
    const [first, ...rest] = featuredProducts;

    return (
        <section id="bakes" className="px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pb-32 lg:pt-32">
            <div className="mx-auto max-w-[1280px]">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <h2 className="font-display mt-5 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-7xl">
                            Menu <span className="font-display-wonky font-medium">terlaris</span> kami.
                        </h2>
                    </div>
                    <div className="lg:col-span-4 lg:col-start-9 lg:pb-2">
                        <p className="text-ink/60">
                            Tiga kue pilihan yang siap dipesan. Klik produk untuk memilih rasa dan
                            jumlah kotaknya.
                        </p>
                        <Link
                            to="/menu"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-bold underline decoration-butter decoration-4 underline-offset-8 transition-[text-underline-offset] hover:underline-offset-4"
                        >
                            Lihat menu lengkap! <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>

                {isLoading ? (
                    <div className="mt-20 grid gap-10 lg:grid-cols-12">
                        <div className="aspect-[5/4] animate-pulse rounded-[6px] bg-sand lg:col-span-7" />
                        <div className="flex flex-col gap-10 lg:col-span-5 lg:pt-16">
                            <div className="aspect-[16/11] animate-pulse rounded-[6px] bg-sand" />
                            <div className="aspect-[4/3] animate-pulse rounded-[6px] bg-sand" />
                        </div>
                    </div>
                ) : error ? (
                    <div className="mt-16 rounded-[10px] border-[1.5px] border-ink bg-sand/50 p-8 text-center">
                        <p className="font-display text-2xl font-medium">Menu belum dapat dimuat</p>
                        <p className="mt-2 text-sm text-ink/60">{error}</p>
                        <button type="button" onClick={refetch} className="btn-primary mt-6">
                            <RefreshCw className="h-4 w-4" />
                            Coba lagi
                        </button>
                    </div>
                ) : featuredProducts.length === 0 ? (
                    <p className="mt-16 py-12 text-center text-ink/55">
                        Belum ada produk yang tersedia saat ini.
                    </p>
                ) : (
                    <div className="mt-20 grid gap-y-20 lg:grid-cols-12 lg:gap-x-10">
                        {first && (
                            <div className="lg:sticky lg:top-28 lg:col-span-7 lg:self-start">
                                <FeaturedCard product={first} index={0} onAdd={setSelectedProduct} />
                            </div>
                        )}
                        <div className="flex flex-col gap-20 lg:col-span-5 lg:pt-28">
                            {rest.map((product, i) => (
                                <FeaturedCard
                                    key={product.id}
                                    product={product}
                                    index={i + 1}
                                    onAdd={setSelectedProduct}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {selectedProduct && (
                <CartPopup
                    key={selectedProduct.id}
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onConfirm={(product, variant, boxes) => {
                        addToCart(product, variant, boxes);
                    }}
                />
            )}
        </section>
    );
}

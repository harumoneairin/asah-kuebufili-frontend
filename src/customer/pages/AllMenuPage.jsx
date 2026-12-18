import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Search, X, UtensilsCrossed, RefreshCw } from 'lucide-react';
import { useProducts } from '../contexts/ProductContext';
import { useCart } from '../contexts/CartContext';
import { getProducts } from '../services/productService';
import { formatRupiah } from '../utils/format';
import CartPopup from '../components/CartPopup';

function AllMenuCatalog({ initialSearch, onSyncUrlSearch }) {
    const {
        products: allProducts,
        isLoading: isBaseLoading,
        error: baseError,
        refetch,
    } = useProducts();
    const { addToCart } = useCart();

    const [searchInput, setSearchInput] = useState(initialSearch);
    const [searchedProducts, setSearchedProducts] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const trimmedQuery = searchInput.trim();

    useEffect(() => {
        if (!trimmedQuery) {
            return;
        }

        let cancelled = false;
        const timer = setTimeout(async () => {
            setIsSearching(true);
            setSearchError(null);
            try {
                const results = await getProducts(trimmedQuery);
                if (!cancelled) {
                    setSearchedProducts(results);
                }
            } catch (err) {
                if (!cancelled) {
                    const apiMessage = err?.response?.data?.error?.message;
                    setSearchError(apiMessage || 'Gagal mencari produk');
                }
            } finally {
                if (!cancelled) {
                    setIsSearching(false);
                }
            }
        }, 280);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [trimmedQuery]);

    const handleSearchChange = (value) => {
        setSearchInput(value);
        if (!value.trim()) {
            setSearchedProducts(null);
            setSearchError(null);
            setIsSearching(false);
            onSyncUrlSearch('');
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        onSyncUrlSearch(trimmedQuery);
    };

    const visibleMenus = trimmedQuery ? (searchedProducts ?? allProducts) : allProducts;
    const isLoading = trimmedQuery ? isSearching && searchedProducts === null : isBaseLoading;
    const activeError = trimmedQuery ? searchError : baseError;

    return (
        <section className="px-5 pb-24 pt-10 sm:px-8 lg:px-12 lg:pt-14">
            <div className="mx-auto max-w-[1280px]">
                <Link
                    to="/"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/65 transition-colors hover:text-ink"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Beranda
                </Link>

                <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
                    <h1 className="font-display text-4xl font-semibold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:col-span-8 lg:text-[6.5rem]">
                        Seluruh Menu
                    </h1>
                    <p className="max-w-sm text-ink/60 lg:col-span-4 lg:pb-3">
                        Pilih kue dan roti, tentukan varian rasa serta isi kotak, lalu masukkan ke
                        keranjang belanja.
                    </p>
                </div>

                {/* Pencarian langsung ke GET /products?search= */}
                <div className="mt-14 flex flex-col gap-4 border-b-[1.5px] border-ink pb-5 sm:flex-row sm:items-center sm:justify-between">
                    <form
                        onSubmit={handleSearchSubmit}
                        className="relative w-full max-w-md"
                        role="search"
                    >
                        <Search
                            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={searchInput}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Cari nama kue (misal: Bolen, Roti, Donat)…"
                            className="w-full rounded-full border-[1.5px] border-ink/25 bg-white py-2.5 pl-11 pr-10 text-sm font-medium text-ink placeholder:text-ink/40 transition-colors focus:border-ink"
                            aria-label="Cari produk di katalog"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={() => handleSearchChange('')}
                                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink/45 hover:bg-ink/5 hover:text-ink"
                                aria-label="Bersihkan pencarian"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </form>

                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/50">
                        {isLoading
                            ? 'Memuat menu…'
                            : `${visibleMenus.length} produk tersedia`}
                    </p>
                </div>

                {isLoading ? (
                    <div className="space-y-12 py-14">
                        {[0, 1].map((idx) => (
                            <div key={idx} className="grid gap-8 lg:grid-cols-12 lg:gap-x-12">
                                <div className="aspect-[5/4] animate-pulse rounded-[6px] bg-sand lg:col-span-5" />
                                <div className="space-y-4 lg:col-span-6 lg:col-start-7">
                                    <div className="h-10 w-2/3 animate-pulse rounded bg-sand" />
                                    <div className="h-4 w-full animate-pulse rounded bg-sand" />
                                    <div className="h-24 w-full animate-pulse rounded bg-sand" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : activeError ? (
                    <div className="my-16 rounded-[10px] border-[1.5px] border-ink bg-sand/50 p-8 text-center">
                        <p className="font-display text-2xl font-medium">Gagal memuat katalog</p>
                        <p className="mt-2 text-sm text-ink/60">{activeError}</p>
                        <button type="button" onClick={refetch} className="btn-primary mt-6">
                            <RefreshCw className="h-4 w-4" />
                            Muat ulang
                        </button>
                    </div>
                ) : visibleMenus.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="font-display text-2xl font-medium text-ink/75">
                            {trimmedQuery
                                ? `Tidak ada produk dengan kata "${trimmedQuery}".`
                                : 'Belum ada menu yang aktif saat ini.'}
                        </p>
                        {trimmedQuery && (
                            <button
                                type="button"
                                onClick={() => handleSearchChange('')}
                                className="mt-4 cursor-pointer text-sm font-bold underline decoration-butter decoration-[3px] underline-offset-[6px]"
                            >
                                Tampilkan seluruh menu
                            </button>
                        )}
                    </div>
                ) : (
                    <ol className="divide-y divide-ink/15">
                        {visibleMenus.map((product, index) => {
                            const flipped = index % 2 === 1;
                            const variants = product.variants ?? [];

                            return (
                                <li
                                    key={product.id}
                                    className="animate-rise grid gap-8 py-12 lg:grid-cols-12 lg:gap-x-12 lg:py-16"
                                    style={{ animationDelay: `${index * 70}ms` }}
                                >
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
                                                flipped
                                                    ? '-right-2 lg:-right-5'
                                                    : '-left-2 lg:-left-5'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                    </div>

                                    <div
                                        className={`flex flex-col lg:col-span-6 ${
                                            flipped ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-7'
                                        }`}
                                    >
                                        <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/45">
                                            {variants.length} pilihan varian
                                        </p>
                                        <h2 className="font-display mt-3 text-4xl font-semibold leading-none tracking-[-0.035em] sm:text-5xl">
                                            {product.name}
                                        </h2>
                                        {product.description && (
                                            <p className="mt-4 max-w-lg leading-relaxed text-ink/60">
                                                {product.description}
                                            </p>
                                        )}

                                        <ul className="mt-8 max-w-lg space-y-3">
                                            {variants.map((variant) => (
                                                <li
                                                    key={variant.id}
                                                    className="flex items-baseline justify-between gap-2 text-sm sm:text-[0.95rem]"
                                                >
                                                    <span className="min-w-0">
                                                        <span className="font-semibold">
                                                            {variant.flavor}
                                                        </span>{' '}
                                                        <span className="whitespace-nowrap text-xs text-ink/50 sm:text-sm sm:text-ink/45">
                                                            · <strong>{variant.pcs_per_box}</strong> pcs
                                                        </span>
                                                    </span>
                                                    <span className="leader" aria-hidden="true" />
                                                    <span className="shrink-0 whitespace-nowrap font-bold tabular-nums">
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
                                                <Plus
                                                    className="h-[18px] w-[18px]"
                                                    strokeWidth={2.4}
                                                />
                                                Pilih & tambah ke keranjang
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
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

export function AllMenuPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const urlSearch = searchParams.get('search') ?? '';

    const handleSyncUrlSearch = (nextQuery) => {
        if (nextQuery) {
            setSearchParams({ search: nextQuery }, { replace: true });
        } else {
            setSearchParams({}, { replace: true });
        }
    };

    return (
        <AllMenuCatalog
            key={urlSearch}
            initialSearch={urlSearch}
            onSyncUrlSearch={handleSyncUrlSearch}
        />
    );
}

export default AllMenuPage;

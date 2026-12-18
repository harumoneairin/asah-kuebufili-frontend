import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, X, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatRupiah } from '../utils/format';

export default function ListCartPopup({
    isOpen = false,
    onClose = () => {},
    onCheckout = () => {},
}) {
    const {
        cart,
        totalBoxCount,
        totalPcsCount,
        totalPrice,
        updateBoxCount,
        removeFromCart,
        clearCart,
    } = useCart();

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden="true" />

            <div
                className="animate-rise fixed left-4 right-4 top-[88px] z-50 drop-shadow-[0_22px_30px_rgb(32_29_24/0.22)] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[23rem]"
                role="dialog"
                aria-label="Daftar keranjang belanja"
            >
                <div className="receipt-edge bg-white text-ink">
                    <div className="flex items-start justify-between px-5 pb-4 pt-5">
                        <div>
                            <p className="font-display-wonky text-2xl font-semibold leading-none">
                                Nota Keranjang
                            </p>
                            <p className="mt-1.5 text-xs text-ink/50">
                                {totalBoxCount > 0
                                    ? `${totalBoxCount} kotak (${totalPcsCount} pcs) dipilih`
                                    : 'Belum ada pesanan'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="-mr-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-ink/50 transition hover:bg-ink/5 hover:text-ink"
                            aria-label="Tutup keranjang"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="mx-5 border-t-2 border-dashed border-ink/20" />

                    <div className="max-h-[min(20rem,50vh)] overflow-y-auto px-5">
                        {cart.length === 0 ? (
                            <div className="py-10 text-center">
                                <p className="font-display text-xl font-medium text-ink/70">
                                    Kosong.
                                </p>
                                <p className="mt-1.5 text-xs text-ink/45">Pilih menu dulu yuk!</p>
                                <Link
                                    to="/menu"
                                    onClick={onClose}
                                    className="mt-5 inline-block text-sm font-bold underline decoration-butter decoration-[3px] underline-offset-[6px]"
                                >
                                    Buka menu
                                </Link>
                            </div>
                        ) : (
                            <ul className="divide-y divide-dashed divide-ink/15">
                                {cart.map((item) => (
                                    <li
                                        key={`${item.product_id}-${item.variant_id}`}
                                        className="flex gap-3 py-4"
                                    >
                                        {item.image_url ? (
                                            <img
                                                src={item.image_url}
                                                alt={item.product_name}
                                                className="h-14 w-14 shrink-0 rounded-[4px] bg-sand object-cover"
                                            />
                                        ) : (
                                            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[4px] bg-sand text-ink/35">
                                                <UtensilsCrossed className="h-5 w-5" />
                                            </span>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className="truncate text-sm font-bold">
                                                    {item.product_name}
                                                </h4>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeFromCart(
                                                            item.product_id,
                                                            item.variant_id,
                                                        )
                                                    }
                                                    className="cursor-pointer text-ink/35 transition hover:text-red-700"
                                                    aria-label={`Hapus ${item.product_name}`}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                            <p className="text-xs text-ink/50">
                                                {item.flavor} ·{' '}
                                                <span className="whitespace-nowrap">
                                                    {item.pcs_per_box} pcs/box
                                                </span>
                                            </p>

                                            <div className="mt-2 flex items-center justify-between gap-2">
                                                <div className="inline-flex items-center rounded-full border border-ink/20">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateBoxCount(
                                                                item.product_id,
                                                                item.variant_id,
                                                                item.box_count - 1,
                                                            )
                                                        }
                                                        className="grid h-7 w-7 cursor-pointer place-items-center text-ink/60 hover:text-ink"
                                                        aria-label="Kurangi jumlah box"
                                                    >
                                                        <Minus className="h-3.5 w-3.5" />
                                                    </button>
                                                    <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                                                        {item.box_count}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateBoxCount(
                                                                item.product_id,
                                                                item.variant_id,
                                                                item.box_count + 1,
                                                            )
                                                        }
                                                        className="grid h-7 w-7 cursor-pointer place-items-center text-ink/60 hover:text-ink"
                                                        aria-label="Tambah jumlah box"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>

                                                <span className="whitespace-nowrap text-sm font-bold tabular-nums">
                                                    {formatRupiah(item.price * item.box_count)}
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {cart.length > 0 && (
                        <div className="px-5 pb-6">
                            <div className="border-t-2 border-dashed border-ink/20 pt-4">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-ink/55">
                                        Total
                                    </span>
                                    <span className="leader" />
                                    <span className="font-display whitespace-nowrap text-xl font-semibold tabular-nums min-[360px]:text-2xl">
                                        {formatRupiah(totalPrice)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 flex gap-2">
                                <button
                                    type="button"
                                    onClick={clearCart}
                                    className="min-h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full border-[1.5px] border-ink/20 px-3.5 text-xs font-semibold text-ink/70 transition hover:border-ink sm:px-4"
                                >
                                    Kosongkan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onCheckout();
                                        onClose();
                                    }}
                                    className="btn-primary min-h-11 flex-1 whitespace-nowrap px-4 text-sm"
                                >
                                    Lanjut Checkout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

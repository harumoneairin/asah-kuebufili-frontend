import { useState, useEffect } from 'react';
import { Plus, Minus, X, UtensilsCrossed } from 'lucide-react';
import { formatRupiah } from '../utils/format';

export default function CartPopup({
    product,
    isOpen = true,
    onClose = () => {},
    onConfirm = () => {},
    defaultBoxes = 1,
}) {
    const [variantId, setVariantId] = useState(() => product?.variants?.[0]?.id ?? null);
    const [boxes, setBoxes] = useState(defaultBoxes);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen, onClose]);

    if (!isOpen || !product) return null;

    const variants = product.variants ?? [];
    // Ambil varian langsung dari product.variants agar kompatibel penuh dengan UUID Supabase
    const variant = variants.find((v) => v.id === variantId) || variants[0] || {};

    // Pilih rasa dulu, lalu tampilkan pilihan isi kotak (pcs_per_box) yang tersedia untuk rasa tersebut
    const flavors = [...new Set(variants.map((v) => v.flavor))];
    const sizesForFlavor = variants.filter((v) => v.flavor === variant.flavor);

    const pcsPerBox = variant.pcs_per_box || 1;
    const pricePerBox = variant.price || 0;
    const totalPcs = boxes * pcsPerBox;
    const totalPrice = boxes * pricePerBox;

    // Saat ganti rasa, pertahankan pcs_per_box bila kombinasi tersebut tersedia
    const selectFlavor = (flavor) => {
        const options = variants.filter((v) => v.flavor === flavor);
        if (options.length === 0) return;
        const samePcs = options.find((v) => v.pcs_per_box === variant.pcs_per_box);
        setVariantId((samePcs || options[0]).id);
    };

    const handleConfirm = () => {
        if (!variant.id) return;
        onConfirm(product, variant, boxes);
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 sm:items-center sm:p-6"
            onClick={onClose}
        >
            <div
                className="animate-rise relative flex max-h-[92vh] w-full max-w-[34rem] flex-col overflow-hidden rounded-t-[22px] bg-cream sm:rounded-[14px]"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-popup-title"
            >
                {/* Kepala: foto + judul */}
                <div className="grid grid-cols-[6.25rem_1fr] border-b-[1.5px] border-ink min-[380px]:grid-cols-[7.5rem_1fr] sm:grid-cols-[9rem_1fr]">
                    {product.image_url ? (
                        <img
                            src={product.image_url}
                            alt=""
                            className="h-full min-h-[7.5rem] w-full bg-sand object-cover sm:min-h-[8rem]"
                        />
                    ) : (
                        <span className="grid h-full min-h-[7.5rem] w-full place-items-center border-r-[1.5px] border-ink bg-sand text-ink/30 sm:min-h-[8rem]">
                            <UtensilsCrossed className="h-8 w-8" />
                        </span>
                    )}
                    <div className="relative min-w-0 p-4 pr-11 sm:p-5 sm:pr-12">
                        <p className="cursor-default text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink/45 sm:text-[0.65rem] sm:tracking-[0.2em]">
                            Pilih varian & jumlah
                        </p>
                        <h3
                            id="cart-popup-title"
                            className="font-display mt-1.5 cursor-default text-2xl font-semibold leading-tight tracking-[-0.03em] sm:mt-2 sm:text-3xl sm:leading-none"
                        >
                            {product.name}
                        </h3>
                        {product.description && (
                            <p className="mt-2 line-clamp-2 cursor-default text-xs leading-relaxed text-ink/55">
                                {product.description}
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute right-2 top-2 grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink/5"
                            aria-label="Tutup pilihan varian"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <div className="space-y-7 overflow-y-auto p-5 sm:p-6">
                    {flavors.length > 1 && (
                        <fieldset>
                            <legend className="cursor-default text-xs font-bold uppercase tracking-[0.16em] text-ink/55">
                                1 · Rasa
                            </legend>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {flavors.map((flavor) => {
                                    const isSelected = flavor === variant.flavor;
                                    return (
                                        <button
                                            key={flavor}
                                            type="button"
                                            onClick={() => selectFlavor(flavor)}
                                            aria-pressed={isSelected}
                                            className={`cursor-pointer rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold transition-colors ${
                                                isSelected
                                                    ? 'border-ink bg-ink text-cream'
                                                    : 'border-ink/20 hover:border-ink'
                                            }`}
                                        >
                                            {flavor}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>
                    )}

                    <fieldset>
                        <legend className="cursor-default text-xs font-bold uppercase tracking-[0.16em] text-ink/55">
                            {flavors.length > 1
                                ? '2 · Isi per kotak'
                                : `${variant.flavor || 'Varian'} · Isi per kotak`}
                        </legend>
                        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                            {sizesForFlavor.map((v) => {
                                const isSelected = v.id === variant.id;
                                return (
                                    <button
                                        key={v.id}
                                        type="button"
                                        onClick={() => setVariantId(v.id)}
                                        aria-pressed={isSelected}
                                        className={`cursor-pointer rounded-[8px] border-[1.5px] px-3.5 py-3 text-left transition-colors ${
                                            isSelected
                                                ? 'border-ink bg-butter'
                                                : 'border-ink/15 bg-white hover:border-ink/50'
                                        }`}
                                    >
                                        <span className="font-display block text-2xl font-semibold leading-none">
                                            {v.pcs_per_box}
                                            <span className="ml-1 font-sans text-xs font-semibold">
                                                pcs
                                            </span>
                                        </span>
                                        <span className="mt-1.5 block whitespace-nowrap text-xs font-medium text-ink/65">
                                            {formatRupiah(v.price)} / box
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <span className="block cursor-default text-xs font-bold uppercase tracking-[0.16em] text-ink/55">
                                Jumlah kotak
                            </span>
                            <span className="mt-1 block cursor-default text-sm text-ink/60">
                                <strong>{totalPcs}</strong> pcs total
                            </span>
                        </div>

                        <div className="flex items-center rounded-full border-[0.5px] border-ink">
                            <button
                                type="button"
                                onClick={() => setBoxes((prev) => Math.max(1, prev - 1))}
                                disabled={boxes <= 1}
                                className="grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-30"
                                aria-label="Kurangi jumlah kotak"
                            >
                                <Minus className="h-4 w-4" />
                            </button>
                            <span
                                className="w-10 text-center text-lg font-bold tabular-nums"
                                aria-live="polite"
                            >
                                {boxes}
                            </span>
                            <button
                                type="button"
                                onClick={() => setBoxes((prev) => prev + 1)}
                                className="grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-ink/5"
                                aria-label="Tambah jumlah kotak"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t-[1.5px] border-ink bg-white p-4 min-[440px]:flex-row min-[440px]:items-center min-[440px]:gap-4 sm:px-6">
                    <div className="flex items-baseline justify-between gap-3 min-[440px]:block min-[440px]:min-w-0 min-[440px]:flex-1">
                        <div>
                            <span className="block cursor-default text-[0.68rem] font-bold uppercase tracking-[0.16em] text-ink/45">
                                Subtotal
                            </span>
                            <span className="mt-0.5 block cursor-default whitespace-nowrap text-[11px] text-ink/45 min-[440px]:hidden">
                                <strong>
                                    {boxes} box × {formatRupiah(pricePerBox)}
                                </strong>
                            </span>
                        </div>
                        <span className="font-display block whitespace-nowrap text-2xl font-semibold leading-tight tabular-nums">
                            {formatRupiah(totalPrice)}
                        </span>
                        <span className="hidden cursor-default whitespace-nowrap text-[11px] text-ink/45 min-[440px]:block">
                            <strong>
                                {boxes} box × {formatRupiah(pricePerBox)}
                            </strong>
                        </span>
                    </div>
                    <button type="button" onClick={onClose} className="btn-ghost hidden sm:inline-flex">
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={!variant.id}
                        className="btn-primary w-full whitespace-nowrap disabled:opacity-50 min-[440px]:w-auto"
                    >
                        Tambah ke keranjang
                    </button>
                </div>
            </div>
        </div>
    );
}

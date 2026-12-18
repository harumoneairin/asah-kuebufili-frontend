import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, UtensilsCrossed, AlertCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useStore } from '../contexts/StoreContext';
import { createOrder } from '../services/orderService';
import { formatRupiah, WA_PATTERN, saveRecentOrderCode } from '../utils/format';

// Sesuai batas validasi Joi di backend (src/routes/orders.js: max 500 karakter)
const NOTES_MAX = 500;

function validate({ customer_name, customer_wa }) {
    const errors = {};
    const name = customer_name.trim();
    const wa = customer_wa.trim().replace(/[\s-]/g, '');

    if (name.length < 2 || name.length > 100) {
        errors.customer_name = 'Nama harus 2–100 karakter.';
    }
    if (!WA_PATTERN.test(wa)) {
        errors.customer_wa =
            'Gunakan format 08xx, 628xx, atau +628xx (contoh: 081234567890).';
    }
    return errors;
}

const inputClass = (hasError) =>
    `mt-2 w-full rounded-[6px] border-[1.5px] bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink/35 transition-colors focus:border-ink ${
        hasError ? 'border-red-700' : 'border-ink/25'
    }`;

export function CheckoutPage() {
    const navigate = useNavigate();
    const { cart, totalBoxCount, totalPcsCount, totalPrice, clearCart } = useCart();
    const { isStoreOpen, closedMessage, pickupNote } = useStore();

    const [form, setForm] = useState({ customer_name: '', customer_wa: '', notes: '' });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting || !isStoreOpen) return;

        const validationErrors = validate(form);
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;

        setIsSubmitting(true);
        setSubmitError('');
        try {
            const createdOrder = await createOrder(form, cart);
            saveRecentOrderCode(createdOrder.order_code);
            clearCart();
            navigate(`/orders/${createdOrder.order_code}`, {
                replace: true,
                state: { initialOrder: createdOrder, justCreated: true },
            });
        } catch (err) {
            const apiError = err?.response?.data?.error;
            const detailText = Array.isArray(apiError?.details) && apiError.details.length > 0
                ? ` (${apiError.details[0]})`
                : '';
            setSubmitError(
                apiError?.message
                    ? `${apiError.message}${detailText}`
                    : 'Gagal mengirim pesanan. Periksa koneksi lalu coba lagi.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="px-5 pb-24 pt-10 sm:px-8 lg:px-12 lg:pt-14">
            <div className="mx-auto max-w-[1280px]">
                <Link
                    to="/menu"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/65 transition-colors hover:text-ink"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Menu
                </Link>

                <div className="mt-10 grid cursor-default gap-8 lg:grid-cols-12 lg:items-end">
                    <h1 className="font-display text-4xl font-semibold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:col-span-8 lg:text-[6.5rem]">
                        Checkout Pesanan
                    </h1>
                    <p className="max-w-sm text-ink/60 lg:col-span-4 lg:pb-3">
                        Isi nama dan nomor WhatsApp. Informasi rekening/QRIS serta unggah bukti
                        pembayaran tampil setelah pesanan dibuat.
                    </p>
                </div>

                <div className="mt-14 border-t-[1.5px] border-ink" />

                {!isStoreOpen && (
                    <div
                        role="alert"
                        className="mt-8 flex items-start gap-3 rounded-[10px] border-[1.5px] border-ink bg-sand p-4 text-sm"
                    >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
                        <div>
                            <p className="font-bold">Toko Sedang Tutup</p>
                            <p className="mt-0.5 text-ink/70">{closedMessage}</p>
                        </div>
                    </div>
                )}

                {cart.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="font-display text-2xl font-medium text-ink/70">
                            Keranjangmu kosong.
                        </p>
                        <div className="mt-5 flex flex-wrap justify-center gap-5 text-sm font-bold">
                            <Link
                                to="/menu"
                                className="underline decoration-butter decoration-[3px] underline-offset-[6px]"
                            >
                                Pilih menu dulu
                            </Link>
                            <Link
                                to="/orders"
                                className="text-ink/65 hover:text-ink hover:underline hover:underline-offset-[6px]"
                            >
                                Sudah punya kode pesanan? Cek di sini
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-x-16">
                        {/* ---------- Form ---------- */}
                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="animate-rise min-w-0 space-y-8 lg:col-span-7"
                        >
                            <div>
                                <label
                                    htmlFor="customer_name"
                                    className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55"
                                >
                                    Nama Lengkap
                                </label>
                                <input
                                    id="customer_name"
                                    name="customer_name"
                                    type="text"
                                    value={form.customer_name}
                                    onChange={handleChange}
                                    placeholder="Contoh: Budi Santoso"
                                    autoComplete="name"
                                    maxLength={100}
                                    className={inputClass(errors.customer_name)}
                                    aria-invalid={Boolean(errors.customer_name)}
                                />
                                {errors.customer_name && (
                                    <p className="mt-2 text-xs font-semibold text-red-700">
                                        {errors.customer_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="customer_wa"
                                    className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55"
                                >
                                    Nomor WhatsApp
                                </label>
                                <input
                                    id="customer_wa"
                                    name="customer_wa"
                                    type="tel"
                                    inputMode="tel"
                                    value={form.customer_wa}
                                    onChange={handleChange}
                                    placeholder="081234567890"
                                    autoComplete="tel"
                                    className={inputClass(errors.customer_wa)}
                                    aria-invalid={Boolean(errors.customer_wa)}
                                />
                                {errors.customer_wa && (
                                    <p className="mt-2 text-xs font-semibold text-red-700">
                                        {errors.customer_wa}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="notes"
                                    className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55"
                                >
                                    Catatan{' '}
                                    <span className="font-semibold normal-case tracking-normal">
                                        (opsional)
                                    </span>
                                </label>
                                <textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    value={form.notes}
                                    onChange={handleChange}
                                    maxLength={NOTES_MAX}
                                    placeholder="Contoh: diambil jam 10 pagi, atau ucapan di kotak."
                                    className={`${inputClass(false)} resize-none`}
                                />
                                <p className="mt-2 text-right text-xs tabular-nums text-ink/40">
                                    {form.notes.length}/{NOTES_MAX}
                                </p>
                            </div>

                            {submitError && (
                                <p
                                    role="alert"
                                    className="rounded-[6px] border-[1.5px] border-red-700 px-4 py-3 text-sm font-semibold text-red-700"
                                >
                                    {submitError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting || !isStoreOpen}
                                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-[18px] w-[18px] animate-spin" />
                                        Mengirim…
                                    </>
                                ) : !isStoreOpen ? (
                                    'Toko Sedang Tutup'
                                ) : (
                                    'Buat pesanan'
                                )}
                            </button>
                        </form>

                        {/* ---------- Ringkasan Nota ---------- */}
                        <aside className="min-w-0 lg:col-span-5">
                            <div className="drop-shadow-[0_22px_30px_rgb(32_29_24/0.14)] lg:sticky lg:top-28">
                                <div className="receipt-edge cursor-default bg-white text-ink">
                                    <div className="px-4 pb-4 pt-6 sm:px-6">
                                        <p className="font-display-wonky text-2xl font-semibold leading-none">
                                            Ringkasan Nota
                                        </p>
                                        <p className="mt-1.5 text-xs text-ink/50">
                                            {totalBoxCount} kotak · {totalPcsCount} pcs total
                                        </p>
                                    </div>

                                    <div className="mx-4 border-t-2 border-dashed border-ink/20 sm:mx-6" />

                                    <ul className="divide-y divide-dashed divide-ink/15 px-4 sm:px-6">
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
                                                    <h4 className="truncate text-sm font-bold">
                                                        {item.product_name}
                                                    </h4>
                                                    <p className="text-xs text-ink/50">
                                                        {item.flavor} ·{' '}
                                                        <span className="whitespace-nowrap">
                                                            {item.pcs_per_box} pcs/box
                                                        </span>{' '}
                                                        <span className="whitespace-nowrap">
                                                            ({item.box_count * item.pcs_per_box} pcs)
                                                        </span>
                                                    </p>
                                                    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs sm:text-sm">
                                                        <span className="whitespace-nowrap tabular-nums text-ink/55">
                                                            {item.box_count} ×{' '}
                                                            {formatRupiah(item.price)}
                                                        </span>
                                                        <span className="whitespace-nowrap text-sm font-bold tabular-nums">
                                                            {formatRupiah(
                                                                item.price * item.box_count,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="px-4 pb-7 sm:px-6">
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

                                        {pickupNote && (
                                            <div className="mt-4 rounded-[6px] bg-sand/65 p-3.5 text-xs leading-relaxed text-ink/70">
                                                <span className="block font-bold uppercase tracking-[0.14em] text-ink/55">
                                                    Catatan Pengambilan
                                                </span>
                                                <span className="mt-1 block">{pickupNote}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CheckoutPage;

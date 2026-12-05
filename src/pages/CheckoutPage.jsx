import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { createOrder } from '../services/orderService';
import { formatRupiah } from '../utils/format';

const NOTES_MAX = 300;

// Menerima 8xx / 08xx / 628xx / +628xx
const WA_PATTERN = /^(\+62|62|0|8)8[1-9][0-9]{6,11}$/;

function validate({ customer_name, customer_wa }) {
    const errors = {};
    const name = customer_name.trim();
    const wa = customer_wa.replace(/[\s-]/g, '');

    if (name.length < 2 || name.length > 100) {
        errors.customer_name = 'Nama harus 2–100 karakter.';
    }
    if (!WA_PATTERN.test(wa)) {
        errors.customer_wa = 'Nomor WhatsApp tidak valid. Contoh: 081234567890';
    }
    return errors;
}

const inputClass = (hasError) =>
    `mt-2 w-full rounded-[6px] border-[1.5px] bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink/35 transition-colors focus:border-ink ${
        hasError ? 'border-red-700' : 'border-ink/25'
    }`;

export function CheckoutPage() {
    const { cart, totalBoxCount, totalPrice, clearCart } = useCart();
    const [form, setForm] = useState({ customer_name: '', customer_wa: '', notes: '' });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [order, setOrder] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const validationErrors = validate(form);
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;

        setIsSubmitting(true);
        setSubmitError('');
        try {
            const data = await createOrder(form, cart);
            setOrder(data);
            clearCart();
        } catch (err) {
            const apiMessage = err?.response?.data?.error?.message;
            setSubmitError(
                apiMessage || 'Gagal mengirim pesanan. Periksa koneksi lalu coba lagi.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // ---------- Pesanan berhasil dibuat ----------
    if (order) {
        return (
            <section className="px-5 pb-24 pt-10 sm:px-8 lg:px-12 lg:pt-14">
                <div className="animate-rise mx-auto max-w-xl text-center">
                    <CheckCircle2 className="mx-auto h-14 w-14 text-ink" strokeWidth={1.5} />
                    <h1 className="font-display mt-6 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                        Pesanan tercatat!
                    </h1>
                    <p className="mt-4 text-ink/60">Simpan kode pesananmu untuk cek status dan bayar.</p>
                    <p className="font-display-wonky mt-8 inline-block rounded-[6px] border-[1.5px] border-ink bg-butter px-6 py-3 text-2xl font-semibold">
                        {order.order_code}
                    </p>
                    <p className="mt-6 text-sm text-ink/55">
                        Total {formatRupiah(order.total_amount)} · Status {order.status}
                    </p>
                    <Link to="/menu" className="btn-primary mt-10">
                        Kembali ke menu
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className="px-5 pb-24 pt-10 sm:px-8 lg:px-12 lg:pt-14">
            <div className="mx-auto max-w-[1280px]">
                {/* ---------- Kepala halaman ---------- */}
                <Link
                    to="/menu"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/65 transition-colors hover:text-ink"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Menu
                </Link>

                <div className="cursor-default mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
                    <h1 className="font-display text-5xl font-semibold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:col-span-8 lg:text-[6.5rem]">
                        Checkout Pesanan
                    </h1>
                    <p className="max-w-sm text-ink/60 lg:col-span-4 lg:pb-3">
                        Isi nama, nomor WhatsApp, dan pembayaran dilakukan setelah pesanan dibuat.
                    </p>
                </div>

                <div className="mt-14 border-t-[1.5px] border-ink" />

                {cart.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="font-display text-2xl font-medium text-ink/70">Keranjangmu kosong.</p>
                        <Link
                            to="/menu"
                            className="mt-5 inline-block text-sm font-bold underline decoration-butter decoration-[3px] underline-offset-[6px]"
                        >
                            Pilih menu dulu
                        </Link>
                    </div>
                ) : (
                    <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-x-16">
                        {/* ---------- Form ---------- */}
                        <form onSubmit={handleSubmit} noValidate className="animate-rise space-y-8 lg:col-span-7">
                            <div>
                                <label
                                    htmlFor="customer_name"
                                    className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55"
                                >
                                    Nama
                                </label>
                                <input
                                    id="customer_name"
                                    name="customer_name"
                                    type="text"
                                    value={form.customer_name}
                                    onChange={handleChange}
                                    placeholder="Nama lengkap"
                                    autoComplete="name"
                                    maxLength={100}
                                    className={inputClass(errors.customer_name)}
                                    aria-invalid={Boolean(errors.customer_name)}
                                />
                                {errors.customer_name && (
                                    <p className="mt-2 text-xs font-semibold text-red-700">{errors.customer_name}</p>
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
                                    <p className="mt-2 text-xs font-semibold text-red-700">{errors.customer_wa}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="notes"
                                    className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55"
                                >
                                    Catatan <span className="font-semibold normal-case tracking-normal">(opsional)</span>
                                </label>
                                <textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    value={form.notes}
                                    onChange={handleChange}
                                    maxLength={NOTES_MAX}
                                    placeholder="Contoh: diambil jam 10 pagi, atau tulisan di kotak."
                                    className={`${inputClass(false)} resize-none`}
                                />
                                <p className="mt-2 text-right text-xs tabular-nums text-ink/40">
                                    {form.notes.length}/{NOTES_MAX}
                                </p>
                            </div>

                            {submitError && (
                                <p role="alert" className="rounded-[6px] border-[1.5px] border-red-700 px-4 py-3 text-sm font-semibold text-red-700">
                                    {submitError}
                                </p>
                            )}

                            <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-[18px] w-[18px] animate-spin" />
                                        Mengirim…
                                    </>
                                ) : (
                                    'Buat pesanan'
                                )}
                            </button>
                        </form>

                        {/* ---------- Ringkasan: nota ---------- */}
                        <aside className="lg:col-span-5">
                            <div className="drop-shadow-[0_22px_30px_rgb(32_29_24/0.14)] lg:sticky lg:top-28">
                                <div className="cursor-default receipt-edge bg-white text-ink">
                                    <div className="px-6 pb-4 pt-6">
                                        <p className="font-display-wonky text-2xl font-semibold leading-none">Ringkasan Nota</p>
                                        <p className="mt-1.5 text-xs text-ink/50">{totalBoxCount} kotak dipilih</p>
                                    </div>

                                    <div className="mx-6 border-t-2 border-dashed border-ink/20" />

                                    <ul className="divide-y divide-dashed divide-ink/15 px-6">
                                        {cart.map((item) => (
                                            <li key={`${item.product_id}-${item.variant_id}`} className="flex gap-3 py-4">
                                                <img
                                                    src={item.image_url}
                                                    alt={item.product_name}
                                                    className="h-14 w-14 shrink-0 rounded-[4px] bg-sand object-cover"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <h4 className="truncate text-sm font-bold">{item.product_name}</h4>
                                                    <p className="text-xs text-ink/50">
                                                        {item.flavor} · {item.pcs_per_box} pcs/box
                                                    </p>
                                                    <div className="mt-1.5 flex items-baseline justify-between text-sm">
                                                        <span className="text-ink/55 tabular-nums">
                                                            {item.box_count} × {formatRupiah(item.price)}
                                                        </span>
                                                        <span className="font-bold tabular-nums">
                                                            {formatRupiah(item.price * item.box_count)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="px-6 pb-7">
                                        <div className="border-t-2 border-dashed border-ink/20 pt-4">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-xs font-bold uppercase tracking-[0.16em] text-ink/55">Total</span>
                                                <span className="leader" />
                                                <span className="font-display text-2xl font-semibold tabular-nums">
                                                    {formatRupiah(totalPrice)}
                                                </span>
                                            </div>
                                        </div>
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

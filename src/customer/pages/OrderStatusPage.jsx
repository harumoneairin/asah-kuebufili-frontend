import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { useStore } from '../contexts/StoreContext';
import {
    ArrowLeft,
    Search,
    Copy,
    Check,
    Upload,
    Loader2,
    RefreshCw,
    Trash2,
    X,
} from 'lucide-react';
import {
    getOrderByCode,
    uploadPaymentProof,
    cancelOrder,
} from '../services/orderService';
import {
    formatRupiah,
    formatDateTimeId,
    buildWhatsappUrl,
    ORDER_CODE_REGEX,
    ORDER_STATUS_META,
    MAX_UPLOAD_BYTES,
    ALLOWED_IMAGE_TYPES,
    getRecentOrders,
    saveRecentOrderCode,
    updateRecentOrderStatus,
    removeRecentOrderCode,
    isOrderHistoryDeletable,
} from '../utils/format';

const STATUS_DOT_CLASS = {
    BELUM_DIBAYAR: 'bg-amber-400',
    MENUNGGU_KONFIRMASI: 'bg-sky-500',
    LUNAS: 'bg-emerald-500',
    DIPROSES: 'bg-orange-500',
    SELESAI: 'bg-emerald-600',
    DIBATALKAN: 'bg-red-500',
};

function DeleteHistoryDialog({ target, onConfirm, onCancel }) {
    useEffect(() => {
        if (!target) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onCancel();
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [target, onCancel]);

    if (!target) return null;

    const statusMeta = target.status ? ORDER_STATUS_META[target.status] : null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 sm:items-center sm:p-6"
            onClick={onCancel}
        >
            <div
                className="animate-rise relative flex w-full max-w-[27rem] flex-col overflow-hidden rounded-t-[22px] border-[1.5px] border-ink bg-cream text-ink sm:rounded-[14px]"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-order-history-title"
            >
                <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2
                                id="delete-order-history-title"
                                className="font-display mt-1.5 cursor-default text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl"
                            >
                                Hapus dari riwayat?
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={onCancel}
                            className="-mr-1.5 -mt-1 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink"
                            aria-label="Tutup konfirmasi hapus riwayat"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border-[1.5px] border-ink/20 bg-white px-4 py-3">
                        <span className="font-display-wonky cursor-default whitespace-nowrap text-xl font-semibold">
                            {target.code}
                        </span>
                        {statusMeta && (
                            <span
                                className={`cursor-default inline-flex items-center rounded-full border-[1.5px] px-3 py-0.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] ${statusMeta.badgeClass}`}
                            >
                                {statusMeta.label}
                            </span>
                        )}
                    </div>

                    <p className="mt-3.5 text-xs leading-relaxed text-ink/70 sm:text-sm">
                        Riwayat pesanan akan terhapus di browser perangkatmu, 
                        sementara histori pesanan akan tetap ada di toko kami, 
                        dan kamu masih bisa cek kapan saja dengan memasukkan kode pesanan.
                    </p>
                </div>

                <div className="flex flex-col-reverse gap-2.5 border-t-[1.5px] border-ink bg-white p-4 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn-ghost min-h-11 px-5 py-2.5 text-sm"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="btn-primary-red min-h-11 px-5 py-2.5 text-sm"
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Ya, Hapus
                    </button>
                </div>
            </div>
        </div>
    );
}

function OrderReceiptDetail({
    orderCode,
    initialOrder,
    justCreated,
    onSyncOrder,
    onStatusChange,
}) {
    const { pickupNote, paymentInfo, sellerWhatsapp, whatsappUrl: defaultWaUrl } = useStore();

    const [order, setOrder] = useState(
        initialOrder?.order_code?.toUpperCase() === orderCode.toUpperCase()
            ? initialOrder
            : null,
    );
    const [isLoading, setIsLoading] = useState(!order);
    const [fetchError, setFetchError] = useState('');

    const [copiedField, setCopiedField] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileError, setFileError] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState('');
    const [sellerWaRedirect, setSellerWaRedirect] = useState('');

    const [confirmingCancel, setConfirmingCancel] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [actionError, setActionError] = useState('');

    useEffect(() => {
        if (!ORDER_CODE_REGEX.test(orderCode)) {
            return undefined;
        }

        let cancelled = false;

        async function loadOrder(silent = false) {
            if (!silent) {
                setIsLoading(true);
                setFetchError('');
            }
            try {
                const data = await getOrderByCode(orderCode);
                if (!cancelled) {
                    setOrder(data);
                    onSyncOrder(data.order_code, data.status);
                }
            } catch (err) {
                if (!cancelled && !silent) {
                    const apiMessage = err?.response?.data?.error?.message;
                    setFetchError(apiMessage || 'Pesanan tidak ditemukan.');
                }
            } finally {
                if (!cancelled && !silent) {
                    setIsLoading(false);
                }
            }
        }

        // Jika datang langsung dari CheckoutPage, kita sudah punya data awal;
        // jika dibuka ulang via URL, ambil dari GET /orders/:order_code.
        if (initialOrder?.order_code?.toUpperCase() === orderCode.toUpperCase()) {
            Promise.resolve().then(() => {
                if (!cancelled) {
                    onSyncOrder(initialOrder.order_code, initialOrder.status);
                }
            });
        } else {
            loadOrder(false);
        }

        return () => {
            cancelled = true;
        };
    }, [orderCode, initialOrder, onSyncOrder]);

    const handleRefresh = async () => {
        setIsLoading(true);
        setFetchError('');
        setActionError('');
        try {
            const data = await getOrderByCode(orderCode);
            setOrder(data);
            onSyncOrder(data.order_code, data.status);
        } catch (err) {
            const apiMessage = err?.response?.data?.error?.message;
            setFetchError(apiMessage || 'Gagal memuat ulang status pesanan.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = async (text, label) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(label);
            setTimeout(() => setCopiedField(''), 2000);
        } catch {
            // Abaikan jika clipboard API ditolak browser
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] ?? null;
        setFileError('');
        setActionError('');
        setUploadMessage('');

        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setFileError('Format file harus JPG, PNG, atau WEBP.');
            setSelectedFile(null);
            e.target.value = '';
            return;
        }

        if (file.size > MAX_UPLOAD_BYTES) {
            setFileError('Ukuran file maksimal 5 MB.');
            setSelectedFile(null);
            e.target.value = '';
            return;
        }

        setSelectedFile(file);
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile || !order || isUploading) return;

        setIsUploading(true);
        setFileError('');
        setActionError('');
        try {
            const result = await uploadPaymentProof(order.order_code, selectedFile);
            setOrder((prev) => ({
                ...prev,
                status: result.status,
                has_payment_proof: result.has_payment_proof ?? true,
            }));
            onStatusChange(order.order_code, result.status);
            if (result.whatsapp_url) {
                setSellerWaRedirect(result.whatsapp_url);
            }
            setSelectedFile(null);
            setUploadMessage(
                'Bukti pembayaran berhasil diunggah! Status pesanan kini Menunggu Konfirmasi.',
            );
        } catch (err) {
            const apiMessage = err?.response?.data?.error?.message;
            setActionError(apiMessage || 'Gagal mengunggah bukti pembayaran.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleCancelOrder = async () => {
        if (!order || isCancelling) return;

        setIsCancelling(true);
        setActionError('');
        try {
            const result = await cancelOrder(order.order_code);
            setOrder((prev) => ({
                ...prev,
                status: result.status,
            }));
            onStatusChange(order.order_code, result.status);
            setConfirmingCancel(false);
        } catch (err) {
            const apiMessage = err?.response?.data?.error?.message;
            setActionError(apiMessage || 'Gagal membatalkan pesanan.');
            setConfirmingCancel(false);
        } finally {
            setIsCancelling(false);
        }
    };

    if (!ORDER_CODE_REGEX.test(orderCode)) {
        return (
            <div className="mt-10 rounded-[12px] border-[1.5px] border-red-700 bg-white p-8 text-center">
                <p className="font-display text-2xl font-medium text-red-800">
                    Format kode pesanan tidak sesuai
                </p>
                <p className="mt-2 text-sm text-ink/65">
                    Kode pesanan mengikuti format <strong>KBF-YYMMDD-XXXX</strong> (contoh:{' '}
                    <code>KBF-261116-A7K2</code>).
                </p>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="mt-10 space-y-6">
                <div className="h-40 animate-pulse rounded-[12px] bg-sand" />
                <div className="h-64 animate-pulse rounded-[12px] bg-sand" />
            </div>
        );
    }

    if (fetchError || !order) {
        return (
            <div className="mt-10 rounded-[12px] border-[1.5px] border-ink bg-sand/50 p-8 text-center">
                <p className="font-display text-2xl font-medium">
                    {fetchError || 'Pesanan tidak ditemukan'}
                </p>
                <p className="mt-2 text-sm text-ink/60">
                    Pastikan kode pesanan <strong>{orderCode.toUpperCase()}</strong> sudah benar.
                </p>
            </div>
        );
    }

    const statusMeta = ORDER_STATUS_META[order.status] ?? {
        label: order.status,
        badgeClass: 'bg-sand text-ink border-ink',
        description: '',
    };

    const items = order.items ?? [];
    const totalBoxes = items.reduce((sum, item) => sum + (item.box_count || 0), 0);
    const totalPcs = items.reduce(
        (sum, item) => sum + (item.quantity ?? (item.box_count || 0) * (item.pcs_per_box || 0)),
        0,
    );

    const formattedTotalPlain = Number(order.total_amount || 0).toLocaleString('id-ID');
    const fallbackContactTemplate =
        order.status === 'MENUNGGU_KONFIRMASI' || order.has_payment_proof
            ? `Halo Kue Bu Fili, saya sudah melakukan pembayaran untuk pesanan ${order.order_code} sebesar Rp${formattedTotalPlain}. Mohon konfirmasinya ya.`
            : `Halo Kue Bu Fili, saya ingin menanyakan pesanan dengan kode ${order.order_code}.`;

    const contactSellerHref =
        sellerWaRedirect ||
        (sellerWhatsapp
            ? buildWhatsappUrl(sellerWhatsapp, fallbackContactTemplate)
            : defaultWaUrl);

    return (
        <div className="animate-rise mt-3 grid gap-10 lg:grid-cols-12 lg:gap-x-12">
            {/* ---------- Kolom Kiri: Nota Pesanan ---------- */}
            <div className="min-w-0 lg:col-span-7">
                {justCreated && (
                    <div className="mb-3 rounded-[10px] border-[1.5px] border-ink bg-butter/45 px-5 py-4 text-sm">
                        <p className="font-bold">Pesanan berhasil dibuat!</p>
                        <p className="mt-1 text-ink/75">
                            Simpan kode pesanan <strong className="whitespace-nowrap">{order.order_code}</strong> di bawah ini
                            untuk mengecek status dan mengunggah bukti pembayaran.
                        </p>
                    </div>
                )}

                <div className="drop-shadow-[0_22px_30px_rgb(32_29_24/0.14)]">
                    <div className="receipt-edge bg-white text-ink">
                        <div className="flex flex-wrap items-start justify-between gap-4 px-4 pb-5 pt-6 sm:px-8">
                            <div className="min-w-0">
                                <p className="cursor-default text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/45">
                                    Kode Pesanan
                                </p>
                                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                    <span className="font-display-wonky whitespace-nowrap text-xl font-semibold min-[380px]:text-2xl sm:text-3xl">
                                        {order.order_code}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleCopy(order.order_code, 'code')}
                                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-ink/25 px-2.5 py-1 text-xs font-semibold text-ink/70 transition hover:border-ink hover:bg-butter"
                                        aria-label="Salin kode pesanan"
                                    >
                                        {copiedField === 'code' ? (
                                            <>
                                                <Check className="h-3.5 w-3.5" /> Disalin
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3.5 w-3.5" /> Salin
                                            </>
                                        )}
                                    </button>
                                </div>
                                <p className="mt-2 text-xs text-ink/50">
                                    Dibuat: {formatDateTimeId(order.created_at)}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <span
                                    className={`cursor-default inline-flex items-center rounded-full border-[1.5px] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] sm:px-3.5 sm:text-xs sm:tracking-[0.14em] ${statusMeta.badgeClass}`}
                                >
                                    {statusMeta.label}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleRefresh}
                                    className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/20 text-ink/60 transition hover:border-ink hover:bg-sand"
                                    title="Perbarui status pesanan"
                                    aria-label="Perbarui status pesanan"
                                >
                                    <RefreshCw className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>

                        {statusMeta.description && (
                            <div className="mx-4 mb-5 rounded-[8px] bg-sand/60 px-4 py-3 text-xs leading-relaxed text-ink/75 sm:mx-8">
                                {statusMeta.description}
                            </div>
                        )}

                        <div className="mx-4 border-t-2 border-dashed border-ink/20 sm:mx-8" />

                        {/* Data pemesan */}
                        <dl className="grid grid-cols-1 gap-3 px-4 py-4 text-sm sm:grid-cols-2 sm:px-8">
                            <div className="min-w-0">
                                <dt className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink/45">
                                    Pemesan
                                </dt>
                                <dd className="mt-0.5 break-words font-semibold">{order.customer_name}</dd>
                            </div>
                            <div className="min-w-0">
                                <dt className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink/45">
                                    WhatsApp
                                </dt>
                                <dd className="mt-0.5 break-all font-semibold tabular-nums">
                                    {order.customer_wa}
                                </dd>
                            </div>
                            {order.notes && (
                                <div className="min-w-0 sm:col-span-2">
                                    <dt className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink/45">
                                        Catatan Pembeli
                                    </dt>
                                    <dd className="mt-0.5 break-words text-ink/75">{order.notes}</dd>
                                </div>
                            )}
                        </dl>

                        <div className="mx-4 border-t-2 border-dashed border-ink/20 sm:mx-8" />

                        {/* Rincian item (menampilkan kotak dan pcs sesuai kontrak) */}
                        <div className="px-4 py-4 sm:px-8">
                            <p className="cursor-default text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ink/45">
                                Rincian Kue ({totalBoxes} kotak · {totalPcs} pcs)
                            </p>
                            <ul className="mt-3 divide-y divide-dashed divide-ink/15">
                                {items.map((item, idx) => {
                                    const pcsTotal =
                                        item.quantity ??
                                        (item.box_count || 0) * (item.pcs_per_box || 0);
                                    return (
                                        <li
                                            key={`${item.product_name}-${item.variant_name || idx}`}
                                            className="py-3.5"
                                        >
                                            <div className="flex items-baseline justify-between gap-3">
                                                <span className="min-w-0 font-bold">
                                                    {item.product_name}
                                                </span>
                                                <span className="shrink-0 whitespace-nowrap font-bold tabular-nums">
                                                    {formatRupiah(item.subtotal)}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs text-ink/60">
                                                <span>
                                                    {item.flavor} ·{' '}
                                                    <span className="whitespace-nowrap">
                                                        {item.pcs_per_box} pcs/kotak
                                                    </span>
                                                </span>
                                                <span className="tabular-nums">
                                                    <span className="whitespace-nowrap">
                                                        {item.box_count} kotak ({pcsTotal} pcs)
                                                    </span>{' '}
                                                    ×{' '}
                                                    <span className="whitespace-nowrap">
                                                        {formatRupiah(item.price)}
                                                    </span>
                                                </span>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="px-4 pb-8 sm:px-8">
                            <div className="border-t-2 border-dashed border-ink/20 pt-4">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                                    <span className="shrink-0 cursor-default text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink/55 sm:text-xs sm:tracking-[0.16em]">
                                        Total Pembayaran
                                    </span>
                                    <span className="leader hidden min-[400px]:block" aria-hidden="true" />
                                    <span className="font-display shrink-0 whitespace-nowrap text-2xl font-semibold tabular-nums sm:text-3xl">
                                        {formatRupiah(order.total_amount)}
                                    </span>
                                </div>
                            </div>

                            {pickupNote && (
                                <div className="mt-5 rounded-[8px] bg-sand/70 p-4 text-xs leading-relaxed text-ink/75">
                                    <span className="block font-bold uppercase tracking-[0.15em] text-ink/55">
                                        Catatan Pengambilan
                                    </span>
                                    <span className="mt-1 block">{pickupNote}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ---------- Kolom Kanan: Pembayaran, Unggah Bukti, Batal & Hubungi Penjual ---------- */}
            <div className="min-w-0 space-y-6 lg:col-span-5">
                {uploadMessage && (
                    <div
                        role="status"
                        className="rounded-[10px] border-[1.5px] border-emerald-900 bg-emerald-50 p-4 text-sm font-medium text-emerald-950"
                    >
                        {uploadMessage}
                    </div>
                )}

                {actionError && (
                    <div
                        role="alert"
                        className="rounded-[10px] border-[1.5px] border-red-700 bg-red-50 p-4 text-sm font-semibold text-red-800"
                    >
                        {actionError}
                    </div>
                )}

                {/* Panel Rekening / QRIS + Unggah Bukti (hanya saat BELUM_DIBAYAR) */}
                {order.status === 'BELUM_DIBAYAR' && (
                    <>
                        <div className="rounded-[14px] border-[1px] border-ink bg-white p-6">
                            <h2 className="font-display text-2xl font-semibold">
                                Tujuan Pembayaran
                            </h2>

                            {paymentInfo ? (
                                <div className="mt-4 space-y-4 text-sm">
                                    {(paymentInfo.bank_name || paymentInfo.account_number) && (
                                        <div className="rounded-[8px] bg-sand/65 p-4">
                                            {paymentInfo.bank_name && (
                                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink/55">
                                                    Bank {paymentInfo.bank_name}
                                                </p>
                                            )}
                                            {paymentInfo.account_number && (
                                                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-display min-w-0 break-all text-xl font-semibold tabular-nums">
                                                        {paymentInfo.account_number}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy(
                                                                paymentInfo.account_number,
                                                                'rekening',
                                                            )
                                                        }
                                                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-ink/25 bg-white px-3 py-1 text-xs font-semibold hover:border-ink hover:bg-butter"
                                                    >
                                                        {copiedField === 'rekening' ? (
                                                            <>
                                                                <Check className="h-3.5 w-3.5" />{' '}
                                                                Disalin
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3.5 w-3.5" />{' '}
                                                                Salin
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                            {paymentInfo.account_name && (
                                                <p className="mt-1 text-xs text-ink/65">
                                                    a.n. <strong>{paymentInfo.account_name}</strong>
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {paymentInfo.qris_image_url && (
                                        <div className="text-center">
                                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-ink/55">
                                                Atau Scan QRIS
                                            </p>
                                            <img
                                                src={paymentInfo.qris_image_url}
                                                alt="QRIS Pembayaran Kue Bu Fili"
                                                className="mx-auto max-h-64 rounded-[8px] border border-ink/20 bg-white p-2 object-contain"
                                            />
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="mt-3 rounded-[8px] bg-sand/65 p-4 text-sm text-ink/70">
                                    Informasi rekening / QRIS menyusul — silakan hubungi penjual
                                    melalui WhatsApp untuk detail pembayaran.
                                </p>
                            )}
                        </div>

                        <form
                            onSubmit={handleUploadSubmit}
                            className="rounded-[14px] border-[1.5px] border-ink bg-white p-6"
                        >
                            <h2 className="font-display text-2xl font-semibold">
                                Unggah Bukti Bayar
                            </h2>
                            <p className="mt-1.5 text-xs leading-relaxed text-ink/60">
                                Format JPG, PNG, atau WEBP (maksimal 5 MB). Setelah bukti diunggah,
                                pesanan tidak dapat dibatalkan sendiri.
                            </p>

                            <label
                                htmlFor="payment_proof_input"
                                className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-ink/30 bg-cream px-4 py-6 text-center transition hover:border-ink hover:bg-sand/45"
                            >
                                <Upload className="h-6 w-6 text-ink/60" />
                                <span className="mt-2 max-w-full break-all text-sm font-bold">
                                    {selectedFile ? selectedFile.name : 'Pilih foto bukti transfer'}
                                </span>
                                <span className="mt-1 text-xs text-ink/50">
                                    {selectedFile
                                        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                                        : 'Klik untuk memilih gambar (maks. 5 MB)'}
                                </span>
                                <input
                                    id="payment_proof_input"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    className="sr-only"
                                />
                            </label>

                            {fileError && (
                                <p className="mt-2 text-xs font-semibold text-red-700">
                                    {fileError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={!selectedFile || isUploading}
                                className="btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-55"
                            >
                                {isUploading ? (
                                    <>
                                        <Loader2 className="h-[18px] w-[18px] animate-spin" />
                                        Mengunggah…
                                    </>
                                ) : (
                                    'Kirim Bukti Pembayaran'
                                )}
                            </button>
                        </form>
                    </>
                )}

                {/* Tombol Hubungi Penjual (utama setelah unggah bukti, opsional di status lain) */}
                <div className="rounded-[14px] border-[1.5px] border-ink bg-white p-6">
                    <h2 className="font-display cursor-default text-xl font-semibold">
                        Butuh Bantuan / Konfirmasi?
                    </h2>
                    <p className="mt-1.5 cursor-default text-xs leading-relaxed text-ink/60">
                        {order.status === 'MENUNGGU_KONFIRMASI'
                            ? 'Bukti bayar sudah masuk. Kamu juga bisa mengirim konfirmasi langsung ke WhatsApp penjual.'
                            : 'Hubungi admin Kue Bu Fili langsung melalui WhatsApp dengan menyertakan kode pesananmu.'}
                    </p>
                    <a
                        href={contactSellerHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-4 w-full ${
                            order.status === 'MENUNGGU_KONFIRMASI' ? 'btn-primary' : 'btn-ghost'
                        }`}
                    >
                        <FaWhatsapp className="h-[18px] w-[18px]" />
                        Hubungi Penjual
                    </a>
                </div>

                {/* Pembatalan oleh pembeli — hanya diizinkan saat BELUM_DIBAYAR */}
                {order.status === 'BELUM_DIBAYAR' && (
                    <div className="rounded-[14px] border-[1.5px] border-ink/20 bg-cream p-5">
                        <p className="font-display cursor-default text-xl font-semibold">
                            Salah pesan / Ganti pesanan?
                        </p>
                        {!confirmingCancel ? (
                            <button
                                type="button"
                                onClick={() => setConfirmingCancel(true)}
                                className="btn-primary-red mt-4 inline-flex w-full cursor-pointer items-center gap-2 text-xs font-bold"
                            >
                                Batalkan Pesanan Ini
                            </button>
                        ) : (
                            <div>
                                <p className="my-3 text-xs font-semibold text-ink/80">
                                    Yakin ingin membatalkan pesanan{' '}
                                    <strong>{order.order_code}</strong>? Tindakan ini tidak dapat
                                    dikembalikan.
                                </p>
                                <div className="mt-3 flex gap-2.5">
                                    <button
                                        type="button"
                                        onClick={handleCancelOrder}
                                        disabled={isCancelling}
                                        className="btn-primary-red w-full cursor-pointer px-4 py-2 text-xs disabled:opacity-60"
                                    >
                                        {isCancelling ? 'Membatalkan…' : 'Ya, Batalkan'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmingCancel(false)}
                                        disabled={isCancelling}
                                        className="w-full cursor-pointer rounded-full border-[1.5px] border-ink/25 px-4 py-2 text-xs font-bold text-ink/75 hover:border-ink"
                                    >
                                        Kembali
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export function OrderStatusPage() {
    const { orderCode: paramCode } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [codeInput, setCodeInput] = useState(paramCode ? paramCode.toUpperCase() : '');
    const [inputError, setInputError] = useState('');

    const [recentOrders, setRecentOrders] = useState(() => getRecentOrders());
    const [verifiedCodes, setVerifiedCodes] = useState(() => new Set());
    const [deleteTarget, setDeleteTarget] = useState(null);

    const inFlightRef = useRef(new Set());
    const completedRef = useRef(new Set());

    const handleSyncOrder = useCallback((code, status = null) => {
        if (!code || !ORDER_CODE_REGEX.test(code)) return;
        const upper = code.toUpperCase();
        const updated = saveRecentOrderCode(upper, status);
        setRecentOrders(updated);
        if (status) {
            completedRef.current.add(upper);
            setVerifiedCodes((prev) => {
                if (prev.has(upper)) return prev;
                const next = new Set(prev);
                next.add(upper);
                return next;
            });
        }
    }, []);

    const handleStatusChange = useCallback((code, nextStatus) => {
        if (!code || !nextStatus) return;
        const upper = code.toUpperCase();
        const updated = updateRecentOrderStatus(upper, nextStatus);
        setRecentOrders(updated);
        completedRef.current.add(upper);
        setVerifiedCodes((prev) => {
            if (prev.has(upper)) return prev;
            const next = new Set(prev);
            next.add(upper);
            return next;
        });
        setDeleteTarget((prev) =>
            prev?.code === upper && !isOrderHistoryDeletable(nextStatus) ? null : prev,
        );
    }, []);

    const codesKey = recentOrders.map((item) => item.code).join(',');

    // Cek status terbaru untuk semua kode pesanan yang tersimpan di localStorage
    // (dengan fallback ke status terakhir di localStorage jika gagal memuat).
    useEffect(() => {
        const inFlight = inFlightRef.current;
        const completed = completedRef.current;
        const codes = codesKey ? codesKey.split(',') : [];
        const pendingCodes = codes.filter(
            (code) => !completed.has(code) && !inFlight.has(code),
        );

        if (pendingCodes.length === 0) return undefined;

        let cancelled = false;
        pendingCodes.forEach((code) => inFlight.add(code));

        pendingCodes.forEach((code) => {
            getOrderByCode(code)
                .then((data) => {
                    if (cancelled || !data?.status) return;
                    const updated = updateRecentOrderStatus(code, data.status);
                    setRecentOrders(updated);
                })
                .catch(() => {
                    // Fallback ke status terakhir yang tersimpan di localStorage
                })
                .finally(() => {
                    if (cancelled) return;
                    inFlight.delete(code);
                    completed.add(code);
                    setVerifiedCodes((prev) => {
                        if (prev.has(code)) return prev;
                        const next = new Set(prev);
                        next.add(code);
                        return next;
                    });
                });
        });

        return () => {
            cancelled = true;
            pendingCodes.forEach((code) => inFlight.delete(code));
        };
    }, [codesKey]);

    const handleLookupSubmit = (e) => {
        e.preventDefault();
        const cleaned = codeInput.trim().toUpperCase();
        if (!ORDER_CODE_REGEX.test(cleaned)) {
            setInputError(
                'Masukkan kode pesanan yang valid, contoh: KBF-261116-A7K2',
            );
            return;
        }
        setInputError('');
        navigate(`/orders/${cleaned}`);
    };

    const handleCancelDelete = useCallback(() => {
        setDeleteTarget(null);
    }, []);

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        const targetEntry = recentOrders.find((item) => item.code === deleteTarget.code);
        const currentStatus = targetEntry?.status ?? deleteTarget.status;

        if (!verifiedCodes.has(deleteTarget.code) || !isOrderHistoryDeletable(currentStatus)) {
            setDeleteTarget(null);
            return;
        }

        const deletedCode = deleteTarget.code;
        const updated = removeRecentOrderCode(deletedCode);
        completedRef.current.delete(deletedCode);

        setRecentOrders(updated);
        setVerifiedCodes((prev) => {
            if (!prev.has(deletedCode)) return prev;
            const next = new Set(prev);
            next.delete(deletedCode);
            return next;
        });
        setDeleteTarget(null);

        if (codeInput.trim().toUpperCase() === deletedCode) {
            setCodeInput('');
        }
        if (paramCode && paramCode.toUpperCase() === deletedCode) {
            navigate('/orders', { replace: true });
        }
    };

    return (
        <section className="px-5 pb-24 pt-6 sm:px-8 lg:px-12 lg:pt-14">
            <div className="mx-auto max-w-[1280px]">
                <Link
                    to="/menu"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-ink/65 transition-colors hover:text-ink"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Kembali ke Menu
                </Link>

                <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:items-end">
                    <h1 className="font-display text-4xl font-semibold leading-[0.92] tracking-[-0.045em] sm:text-7xl lg:col-span-8 lg:text-[6rem]">
                        Nota &amp; Status Pesanan
                    </h1>
                    <p className="max-w-sm text-ink/60 lg:col-span-4 lg:pb-2">
                        Masukkan kode pesanan untuk melihat rincian nota, rekening/QRIS, atau
                        mengunggah bukti pembayaran.
                    </p>
                </div>

                {/* Form pencarian kode pesanan */}
                <form
                    onSubmit={handleLookupSubmit}
                    className="mt-5 flex flex-col gap-3 border-y-[1.5px] border-ink py-6 sm:flex-row sm:items-center"
                >
                    <div className="relative flex-1">
                        <Search
                            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            value={codeInput}
                            onChange={(e) => {
                                setCodeInput(e.target.value.toUpperCase());
                                if (inputError) setInputError('');
                            }}
                            placeholder="Contoh: KBF-261116-A7K2"
                            className="w-full rounded-full border-[1.5px] border-ink/30 bg-white py-3 pl-11 pr-4 text-sm font-bold uppercase tracking-wider text-ink placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-ink/40 focus:border-ink"
                            aria-label="Kode pesanan"
                        />
                    </div>
                    <button type="submit" className="btn-primary shrink-0">
                        Cek Pesanan
                    </button>
                </form>

                {inputError && (
                    <p className="mt-2 text-xs font-semibold text-red-700">{inputError}</p>
                )}

                {recentOrders.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold uppercase tracking-[0.15em] text-ink/45">
                            Pesanan terakhir di perangkat ini:
                        </span>
                        {recentOrders.map(({ code, status }) => {
                            const isActive =
                                Boolean(paramCode) &&
                                paramCode.toUpperCase() === code.toUpperCase();
                            const isChecking = !verifiedCodes.has(code);
                            const canDelete = !isChecking && isOrderHistoryDeletable(status);
                            const statusMeta = status ? ORDER_STATUS_META[status] : null;
                            const dotClass = status ? STATUS_DOT_CLASS[status] : null;
                            const isInProgress =
                                !isChecking && Boolean(status) && !isOrderHistoryDeletable(status);

                            const deleteTooltip = isChecking
                                ? 'Memeriksa status pesanan…'
                                : canDelete
                                  ? `Hapus ${code} dari riwayat perangkat ini`
                                  : isInProgress
                                    ? `Pesanan ${code} sedang berlangsung (${statusMeta?.label ?? status}) dan belum dapat dihapus`
                                    : `Status pesanan ${code} belum dapat diverifikasi`;

                            return (
                                <div
                                    key={code}
                                    className={`inline-flex items-center rounded-full border transition ${
                                        isActive
                                            ? 'border-ink bg-butter text-ink'
                                            : 'border-ink/20 bg-white text-ink/75 hover:border-ink'
                                    }`}
                                >
                                    <Link
                                        to={`/orders/${code}`}
                                        onClick={() => setCodeInput(code)}
                                        title={
                                            statusMeta
                                                ? `${code} · ${statusMeta.label}`
                                                : code
                                        }
                                        className="inline-flex items-center gap-1.5 whitespace-nowrap py-1.5 pl-3 pr-1.5 font-bold"
                                    >
                                        {dotClass && (
                                            <span
                                                aria-hidden="true"
                                                className={`h-2 w-2 shrink-0 rounded-full border border-ink/35 ${dotClass}`}
                                            />
                                        )}
                                        <span>{code}</span>
                                    </Link>

                                    <button
                                        type="button"
                                        disabled={!canDelete}
                                        onClick={() =>
                                            canDelete && setDeleteTarget({ code, status })
                                        }
                                        title={deleteTooltip}
                                        aria-label={deleteTooltip}
                                        className={`mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-full transition ${
                                            canDelete
                                                ? 'cursor-pointer text-ink/60 hover:bg-red-600 hover:text-white'
                                                : 'cursor-not-allowed text-ink/25'
                                        }`}
                                    >
                                        {isChecking ? (
                                            <Loader2
                                                className="h-3 w-3 animate-spin"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}

                {paramCode ? (
                    <OrderReceiptDetail
                        key={paramCode.toUpperCase()}
                        orderCode={paramCode}
                        initialOrder={location.state?.initialOrder ?? null}
                        justCreated={Boolean(location.state?.justCreated)}
                        onSyncOrder={handleSyncOrder}
                        onStatusChange={handleStatusChange}
                    />
                ) : (
                    <div className="py-20 text-center text-ink/55">
                        <p className="font-display text-2xl font-medium text-ink/75">
                            Belum ada kode pesanan yang dipilih.
                        </p>
                        <p className="mt-2 text-sm">
                            Ketik kode <strong>KBF-YYMMDD-XXXX</strong> di atas atau pesan kue baru
                            melalui halaman Menu.
                        </p>
                    </div>
                )}
            </div>

            <DeleteHistoryDialog
                target={deleteTarget}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </section>
    );
}

export default OrderStatusPage;

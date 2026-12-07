import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    X,
    UtensilsCrossed,
    Receipt,
    MapPin,
    ArrowUpRight,
    ArrowRight,
} from 'lucide-react';
import { FaWhatsapp, FaTiktok } from 'react-icons/fa';
import { FiInstagram } from 'react-icons/fi';
import { useProducts } from '../../contexts/ProductContext';
import { useStore } from '../../contexts/StoreContext';
import { STORE, formatRupiah, getMinPrice } from '../../utils/format';

const QUICK_SUGGESTIONS = ['bolen', 'menu', 'cek pesanan', 'lokasi', 'whatsapp'];

function ResultRow({ item }) {
    const IconComponent = item.icon;
    const TrailingIcon = item.type === 'internal' ? ArrowRight : ArrowUpRight;

    return (
        <>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-butter">
                <IconComponent className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{item.title}</span>
                <span className="block truncate text-xs text-ink/55">{item.subtitle}</span>
            </span>
            <TrailingIcon className="h-4 w-4 shrink-0 text-ink/40 transition-transform group-hover:translate-x-0.5" />
        </>
    );
}

export default function SearchHeader({ isOpen = false, onClose = () => {} }) {
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);
    const navigate = useNavigate();
    const { products } = useProducts();
    const { whatsappUrl, whatsappLabel } = useStore();

    const searchItems = useMemo(() => {
        const productRows = products.map((product) => {
            const flavorKeywords = (product.variants ?? []).map((v) =>
                String(v.flavor || '').toLowerCase(),
            );
            return {
                id: `product-${product.id}`,
                title: product.name,
                subtitle: `Mulai ${formatRupiah(getMinPrice(product))} · Lihat di menu`,
                type: 'internal',
                to: `/menu?search=${encodeURIComponent(product.name)}`,
                icon: UtensilsCrossed,
                keywords: [product.name.toLowerCase(), ...flavorKeywords],
            };
        });

        const staticRows = [
            {
                id: 'all-menu',
                title: 'Lihat seluruh menu',
                subtitle: 'Tampilkan katalog lengkap kue & roti Kue Bu Fili',
                type: 'internal',
                to: '/menu',
                icon: UtensilsCrossed,
                keywords: ['product', 'produk', 'menu', 'semua menu', 'katalog', 'kue', 'roti'],
            },
            {
                id: 'order-status',
                title: 'Cek Status & Nota Pesanan',
                subtitle: 'Cari kode pesanan (KBF-YYMMDD-XXXX) atau unggah bukti bayar',
                type: 'internal',
                to: '/orders',
                icon: Receipt,
                keywords: [
                    'pesanan',
                    'cek pesanan',
                    'status',
                    'nota',
                    'bayar',
                    'bukti',
                    'kbf',
                    'order',
                ],
            },
            {
                id: 'google-maps',
                title: 'Cek Lokasi di Google Maps',
                subtitle: 'Lihat titik lokasi toko Kue Bu Fili di Maps',
                type: 'external',
                href: STORE.mapsUrl,
                icon: MapPin,
                keywords: ['lokasi', 'tempat', 'maps', 'google maps', 'map', 'alamat', 'toko'],
            },
            {
                id: 'whatsapp',
                title: 'WhatsApp Kue Bu Fili',
                subtitle: whatsappLabel,
                type: 'external',
                href: whatsappUrl,
                icon: FaWhatsapp,
                keywords: ['sosial media', 'sosmed', 'whatsapp', 'wa', 'kontak', 'hubungi'],
            },
            {
                id: 'instagram',
                title: 'Instagram @kuebufili',
                subtitle: 'instagram.com/kuebufili',
                type: 'external',
                href: STORE.instagramUrl,
                icon: FiInstagram,
                keywords: ['sosial media', 'sosmed', 'instagram', 'ig'],
            },
            {
                id: 'tiktok',
                title: 'TikTok @kue_bufili',
                subtitle: 'tiktok.com/@kue_bufili',
                type: 'external',
                href: STORE.tiktokUrl,
                icon: FaTiktok,
                keywords: ['sosial media', 'sosmed', 'tiktok', 'tt'],
            },
        ];

        return [...productRows, ...staticRows];
    }, [products, whatsappUrl, whatsappLabel]);

    useEffect(() => {
        if (!isOpen) return;

        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 30);

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const normalizedQuery = query.trim().toLowerCase();
    const queryWords = normalizedQuery.split(/\s+/).filter(Boolean);

    const matchesItem = (item) => {
        if (item.title.toLowerCase().includes(normalizedQuery)) return true;

        return item.keywords.some((keyword) => {
            if (keyword.length <= 2) {
                return normalizedQuery === keyword || queryWords.includes(keyword);
            }
            if (keyword.includes(normalizedQuery)) return true;
            return queryWords.some((word) => word.length >= 3 && keyword.includes(word));
        });
    };

    const filteredItems = normalizedQuery ? searchItems.filter(matchesItem) : [];

    const handleClose = () => {
        setQuery('');
        onClose();
    };

    const handleSelectInternal = (to) => {
        handleClose();
        navigate(to);
    };

    const handleKeyDownInput = (e) => {
        if (e.key === 'Enter' && filteredItems.length >= 1) {
            const target = filteredItems[0];
            if (target.type === 'internal') {
                handleSelectInternal(target.to);
            } else {
                window.open(target.href, '_blank', 'noopener,noreferrer');
                handleClose();
            }
        }
    };

    const rowClass =
        'group flex w-full cursor-pointer items-center gap-3 rounded-[10px] p-2.5 text-left transition-colors hover:bg-sand/70';

    return (
        <>
            <div className="fixed inset-0 z-40" onClick={handleClose} aria-hidden="true" />

            <div
                className="animate-rise fixed left-4 right-4 top-[88px] z-50 overflow-hidden rounded-[14px] border-[1.5px] border-ink bg-cream shadow-[6px_6px_0_var(--color-ink)] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[25rem]"
                role="dialog"
                aria-label="Pencarian cepat"
            >
                <div className="flex items-center gap-3 border-b-[1.5px] border-ink px-4 py-3.5">
                    <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDownInput}
                        placeholder="Cari kue, cek pesanan, lokasi…"
                        className="w-full bg-transparent text-[0.95rem] font-medium placeholder:text-ink/40 focus:outline-none focus-visible:outline-none"
                        aria-label="Kata kunci pencarian"
                    />
                    <button
                        type="button"
                        onClick={() => {
                            if (query) {
                                setQuery('');
                                inputRef.current?.focus();
                            } else {
                                handleClose();
                            }
                        }}
                        className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-ink/45 transition hover:bg-ink/5 hover:text-ink"
                        aria-label={query ? 'Hapus kata kunci' : 'Tutup pencarian'}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="max-h-80 overflow-y-auto p-3">
                    {!normalizedQuery ? (
                        <div className="px-1.5 py-2">
                            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ink/45">
                                Coba kata kunci
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {QUICK_SUGGESTIONS.map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        type="button"
                                        onClick={() => {
                                            setQuery(suggestion);
                                            inputRef.current?.focus();
                                        }}
                                        className="cursor-pointer rounded-full border-[1.5px] border-ink/15 px-3 py-1 text-xs font-semibold text-ink/75 transition-colors hover:border-ink hover:bg-butter"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="px-2 py-8 text-center">
                            <p className="font-display text-lg font-medium">
                                Tidak ada hasil untuk &ldquo;{query}&rdquo;
                            </p>
                            <p className="mt-1.5 text-xs text-ink/50">
                                Coba ketik nama kue, pesanan, lokasi, atau sosial media.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-0.5">
                            <p className="px-1.5 pb-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ink/45">
                                Pilihan hasil
                            </p>
                            {filteredItems.map((item) =>
                                item.type === 'internal' ? (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => handleSelectInternal(item.to)}
                                        className={rowClass}
                                    >
                                        <ResultRow item={item} />
                                    </button>
                                ) : (
                                    <a
                                        key={item.id}
                                        href={item.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={handleClose}
                                        className={rowClass}
                                    >
                                        <ResultRow item={item} />
                                    </a>
                                ),
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

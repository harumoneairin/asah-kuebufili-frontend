import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, Search, X, ArrowUpRight } from 'lucide-react';
import logoUrl from '../../assets/kue-bu-fili-logo.png';
import { useCart } from '../../contexts/CartContext';
import { useStore } from '../../contexts/StoreContext';
import { STORE } from '../../utils/format';
import ListCartPopup from './ListCartPopup';
import SearchHeader from './SearchHeader';

export function Header() {
    const { totalBoxCount } = useCart();
    const { isStoreOpen, closedMessage, whatsappUrl } = useStore();
    const navigate = useNavigate();
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isNavOpen, setIsNavOpen] = useState(false);
    const closeNav = () => setIsNavOpen(false);

    const navItems = [
        { label: 'Menu', to: '/menu' },
        { label: 'Cek Pesanan', to: '/orders' },
        { label: 'Kunjungi Kami', href: STORE.mapsUrl },
        { label: 'Kontak', href: whatsappUrl },
    ];

    return (
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream">
            {!isStoreOpen && (
                <div
                    role="status"
                    className="bg-ink px-5 py-2 text-center text-xs font-semibold text-cream sm:px-8"
                >
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-butter" aria-hidden="true" />
                    {closedMessage}
                </div>
            )}

            <div className="mx-auto flex h-[78px] max-w-[1360px] items-center gap-6 px-5 sm:px-8 lg:px-12">
                <Link
                    to="/"
                    onClick={closeNav}
                    className="group flex items-center gap-2.5"
                    aria-label="Kue Bu Fili — beranda"
                >
                    <img
                        src={logoUrl}
                        alt=""
                        className="h-14 w-14 shrink-0 object-contain transition-transform duration-300 group-hover:-rotate-6"
                    />
                    <span className="hidden leading-none min-[440px]:block">
                        <span className="font-display-wonky block whitespace-nowrap text-[1.35rem] font-semibold">
                            Kue Bu Fili
                        </span>
                        <span className="mt-1 hidden text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-ink/45 sm:block">
                            Home bakery · Surabaya
                        </span>
                    </span>
                </Link>

                <nav
                    className="ml-auto hidden items-center gap-9 text-sm font-semibold lg:flex"
                    aria-label="Navigasi utama"
                >
                    {navItems.map((item) =>
                        item.to ? (
                            <NavLink key={item.label} to={item.to} className="nav-link">
                                {item.label}
                            </NavLink>
                        ) : (
                            <a
                                key={item.label}
                                className="nav-link"
                                href={item.href}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {item.label}
                            </a>
                        ),
                    )}
                </nav>

                <div className="ml-auto flex items-center gap-2.5 lg:ml-4">
                    <span className="relative inline-flex">
                        <button
                            type="button"
                            onClick={() => {
                                setIsSearchOpen((prev) => !prev);
                                setIsCartOpen(false);
                            }}
                            className="icon-btn"
                            aria-label="Cari menu"
                            aria-expanded={isSearchOpen}
                        >
                            <Search size={18} strokeWidth={2.2} aria-hidden="true" />
                        </button>

                        <SearchHeader isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
                    </span>

                    <span className="relative inline-flex">
                        <button
                            type="button"
                            onClick={() => {
                                setIsCartOpen((prev) => !prev);
                                setIsSearchOpen(false);
                            }}
                            className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-ink pl-4 pr-1.5 text-sm font-bold text-cream transition-colors hover:bg-ink/85"
                            aria-label="Lihat keranjang belanja"
                            aria-expanded={isCartOpen}
                        >
                            <ShoppingBag size={17} strokeWidth={2.2} aria-hidden="true" />
                            <span className="hidden sm:inline">Keranjang</span>
                            <span
                                className={`grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs tabular-nums transition-colors ${
                                    totalBoxCount > 0
                                        ? 'bg-butter text-ink'
                                        : 'bg-cream/15 text-cream/70'
                                }`}
                                aria-label={`${totalBoxCount} kotak di keranjang`}
                            >
                                {totalBoxCount}
                            </span>
                        </button>

                        <ListCartPopup
                            isOpen={isCartOpen}
                            onClose={() => setIsCartOpen(false)}
                            onCheckout={() => navigate('/checkout')}
                        />
                    </span>

                    <button
                        type="button"
                        className="icon-btn lg:hidden"
                        aria-label={isNavOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                        aria-expanded={isNavOpen}
                        onClick={() => {
                            setIsNavOpen((prev) => !prev);
                            setIsCartOpen(false);
                            setIsSearchOpen(false);
                        }}
                    >
                        {isNavOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {isNavOpen && (
                <nav
                    className="animate-rise border-t border-ink/10 bg-cream px-5 pb-8 pt-4 sm:px-8 lg:hidden"
                    aria-label="Navigasi mobile"
                >
                    <ul className="divide-y divide-ink/10">
                        {navItems.map((item, index) => {
                            const content = (
                                <>
                                    <span className="text-xs font-bold tabular-nums text-ink/35">
                                        0{index + 1}
                                    </span>
                                    <span className="font-display flex-1 text-3xl font-medium">
                                        {item.label}
                                    </span>
                                    <ArrowUpRight className="h-5 w-5 text-ink/40" />
                                </>
                            );
                            const className = 'flex items-baseline gap-4 py-4';

                            return (
                                <li key={item.label}>
                                    {item.to ? (
                                        <Link to={item.to} className={className} onClick={closeNav}>
                                            {content}
                                        </Link>
                                    ) : (
                                        <a
                                            href={item.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={className}
                                            onClick={closeNav}
                                        >
                                            {content}
                                        </a>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}
        </header>
    );
}

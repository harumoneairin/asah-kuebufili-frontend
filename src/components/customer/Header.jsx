import { ShoppingCart, Menu, Search } from 'lucide-react';
import "@fontsource-variable/fraunces";
import logoUrl from '../../assets/kue-bu-fili-logo.png';

export function Header() {
    return (
    <header className="relative z-30 border-b border-black/10 bg-[#fffdf7]">
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#" className="flex items-center gap-3" aria-label="Kue Bu Fili">
            <span className="grid h-20 w-20 shrink-0 place-items-center">
            <img
                src={logoUrl}
                alt="Kue Bu Fili"
                className="h-full w-full object-contain"
            />
            </span>
            <span>
            <span className="block font-fraunces text-xl font-bold leading-none">Kue Bu Fili</span>
            </span>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-semibold lg:flex" aria-label="Primary navigation">
            <a className="nav-link" href="#bakes">Produk</a>
            <a className="nav-link" href="https://maps.app.goo.gl/jJq61Y9PhBJYCiw7A" target="_blank" rel="noreferrer">Kunjungi Kami</a>
            <a className="nav-link" href="https://wa.me/6281334072916" target="_blank" rel="noreferrer">Kontak</a>
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
            <button type="button" className="button-secondary flex items-center gap-2 rounded-full bg-[#f8c820] px-5 py-3 border border-transparent hover:border hover:border-black cursor-pointer transition-all duration-200" aria-label="Cari menu">
            <Search size={20} aria-hidden="true" />
            </button>

            <button type="button" className="button-secondary flex items-center gap-2 rounded-full bg-[#f8c820] px-5 py-3 border border-transparent hover:border hover:border-black cursor-pointer transition-all duration-200" aria-label="Lihat keranjang belanja">
            <ShoppingCart size={20} aria-hidden="true" />
            </button>

            <button type="button" className="button-secondary flex items-center gap-2 rounded-full bg-[#f8c820] px-5 py-3 border border-transparent hover:border hover:border-black cursor-pointer transition-all duration-200" aria-label="Buka menu navigasi">
            <Menu size={20} aria-hidden="true" />
            </button>
        </div>
        </div>
    </header>
    );
}
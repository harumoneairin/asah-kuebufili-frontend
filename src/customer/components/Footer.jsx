import { Link } from 'react-router-dom';
import { FaWhatsapp, FaTiktok } from 'react-icons/fa';
import { FiInstagram } from 'react-icons/fi';
import { ArrowUpRight } from 'lucide-react';
import logoUrl from '../assets/kue-bu-fili-logo.png';
import { STORE } from '../utils/format';
import { useStore } from '../contexts/StoreContext';

export function Footer() {
    const { whatsappUrl } = useStore();

    return (
        <footer id="contact" className="relative bg-butter px-5 pb-8 pt-20 text-ink sm:px-8 lg:px-12">
            <div className="mx-auto max-w-[1280px]">
                <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-4 border-b-[1.5px] border-ink pb-12 sm:flex-row sm:items-end sm:justify-between"
                >
                    <span className="font-display max-w-3xl text-4xl font-semibold leading-[1] tracking-[-0.035em] sm:text-6xl">
                        Mau pesan banyak untuk acara?{' '}
                        <span className="font-display-wonky font-medium underline decoration-[3px] underline-offset-[10px] group-hover:decoration-cream">
                            Chat Bu Fili.
                        </span>
                    </span>
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-[1.5px] border-ink transition-colors group-hover:bg-ink group-hover:text-butter">
                        <ArrowUpRight className="h-7 w-7 transition-transform group-hover:rotate-45" />
                    </span>
                </a>

                <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="flex items-start gap-5 sm:col-span-2 lg:col-span-6">
                        <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-cream">
                            <img
                                src={logoUrl}
                                alt="Logo Kue Bu Fili"
                                className="h-[88%] w-[88%] object-contain"
                            />
                        </span>
                        <div className='cursor-default'>
                            <p className="font-display-wonky text-3xl font-semibold">Kue Bu Fili</p>
                            <p className="mt-3 max-w-[300px] leading-7 text-ink/70">
                                Kue bolen, roti boy, roti cokelat, donat, cake bolu, dan aneka kue
                                rumahan Surabaya.
                            </p>
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <p className="cursor-default text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55">
                            Jelajahi
                        </p>
                        <div className="mt-4 flex flex-col gap-3 text-sm font-semibold">
                            <Link to="/menu" className="w-fit hover:underline hover:underline-offset-4">
                                Semua Menu
                            </Link>
                            <Link
                                to="/orders"
                                className="w-fit hover:underline hover:underline-offset-4"
                            >
                                Cek Status Pesanan
                            </Link>
                            <a
                                href={STORE.mapsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="w-fit hover:underline hover:underline-offset-4"
                            >
                                Kunjungi Toko Kami
                            </a>
                            <span className="text-ink/60">{STORE.addressLine1}, Surabaya</span>
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <p className="cursor-default text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink/55">
                            Sosial Media
                        </p>
                        <div className="mt-5 flex gap-3">
                            <a
                                href={STORE.instagramUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="social-button"
                                aria-label="Instagram"
                            >
                                <FiInstagram />
                            </a>
                            <a
                                href={STORE.tiktokUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="social-button"
                                aria-label="TikTok"
                            >
                                <FaTiktok />
                            </a>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Hubungi kami melalui WhatsApp"
                                className="social-button"
                            >
                                <FaWhatsapp />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-ink/20 pt-7 text-xs text-ink/60 sm:flex-row sm:items-center sm:justify-between">
                    <p>© 2026 Kue Bu Fili. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}

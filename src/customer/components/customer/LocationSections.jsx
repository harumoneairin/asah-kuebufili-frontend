import { ArrowUpRight } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import gMapsLocation from '../../assets/gmaps-location.jpg';
import { STORE } from '../../utils/format';
import { useStore } from '../../contexts/StoreContext';
import { GoogleMapsIcon } from './icons';

export function LocationSections() {
    const { whatsappUrl, whatsappLabel } = useStore();

    return (
        <section id="visit" className="relative bg-ink px-5 py-24 text-cream sm:px-8 lg:px-12 lg:py-32">
            <div className="mx-auto grid max-w-[1280px] items-center gap-16 lg:grid-cols-12 lg:gap-x-10">
                <div className="lg:col-span-5">
                    <h2 className="font-display mt-5 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                        Temukan kami
                        <br />
                        <span className="font-display-wonky font-medium text-butter">
                            di Google Maps.
                        </span>
                    </h2>

                    <address className="mt-12 max-w-sm border-l-[3px] border-butter pl-5 not-italic">
                        <span className="block text-[0.68rem] font-bold uppercase tracking-[0.2em] text-cream/45">
                            Lokasi
                        </span>
                        <span className="mt-3 block text-lg leading-8">
                            {STORE.addressLine1}
                            <br />
                            {STORE.addressLine2}
                        </span>
                    </address>

                    <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                        <a
                            href={STORE.mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-primary border-butter hover:shadow-[3px_3px_0_var(--color-cream)]"
                        >
                            Buka di Google Maps
                            <GoogleMapsIcon className="h-[18px] w-auto" />
                        </a>
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 text-sm font-semibold text-cream/75 transition-colors hover:text-cream"
                        >
                            <FaWhatsapp className="h-4 w-4" />
                            Atau Hubungi: {whatsappLabel}
                            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                    </div>
                </div>

                <div className="relative lg:col-span-7 lg:pl-6">
                    <a
                        href={STORE.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative block rotate-[1.5deg] bg-cream p-3 pb-12 text-ink transition-transform duration-500 hover:rotate-0 sm:p-4 sm:pb-14"
                        aria-label="Buka lokasi Kue Bu Fili di Google Maps"
                    >
                        <span className="tape -top-4 left-10 -rotate-6" aria-hidden="true" />
                        <span className="tape -top-3 right-8 rotate-[8deg]" aria-hidden="true" />
                        <span className="block aspect-[16/10] overflow-hidden">
                            <img
                                src={gMapsLocation}
                                alt="Peta lokasi Kue Bu Fili di Griya Benowo Indah, Surabaya"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                loading="lazy"
                            />
                        </span>
                        <span className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs sm:bottom-4 sm:left-5 sm:right-5">
                            <span className="font-display-wonky text-base">
                                Kue Bu Fili, Surabaya
                            </span>
                            <span className="font-bold uppercase tracking-[0.16em] text-ink/50">
                                Ketuk untuk navigasi →
                            </span>
                        </span>
                    </a>
                </div>
            </div>
        </section>
    );
}

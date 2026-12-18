import { ArrowUpRight } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import gMapsLocation from '../assets/gmaps-location.webp';
import { STORE } from '../utils/format';
import { useStore } from '../contexts/StoreContext';
import { GoogleMapsIcon } from './icons';

export function LocationSections() {
    const { whatsappUrl, whatsappLabel } = useStore();

    return (
        <section id="visit" className="relative bg-ink px-5 py-16 text-cream sm:px-8 sm:py-24 lg:px-12 lg:py-32">
            <div className="mx-auto grid max-w-[1280px] items-center gap-12 sm:gap-16 lg:grid-cols-12 lg:gap-x-10">
                <div className="min-w-0 lg:col-span-5">
                    <h2 className="font-display mt-3 text-[clamp(2.25rem,9.2vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.04em] sm:mt-5 sm:text-6xl">
                        Temukan kami
                        <br />
                        <span className="font-display-wonky font-medium text-butter">
                            di Google Maps.
                        </span>
                    </h2>

                    <address className="mt-10 max-w-sm border-l-[3px] border-butter pl-4 not-italic sm:mt-12 sm:pl-5">
                        <span className="block text-[0.68rem] font-bold uppercase tracking-[0.2em] text-cream/45">
                            Lokasi
                        </span>
                        <span className="mt-2.5 block text-base leading-7 sm:mt-3 sm:text-lg sm:leading-8">
                            {STORE.addressLine1}
                            <br />
                            {STORE.addressLine2}
                        </span>
                    </address>

                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-10">
                        <a
                            href={STORE.mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-primary border-butter hover:shadow-[3px_3px_0_var(--color-cream)]"
                        >
                            Buka di Google Maps
                            <GoogleMapsIcon className="h-[18px] w-auto shrink-0" />
                        </a>
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cream/75 transition-colors hover:text-cream"
                        >
                            <FaWhatsapp className="h-4 w-4 shrink-0" />
                            <span>
                                Atau Hubungi:{' '}
                                <span className="whitespace-nowrap">{whatsappLabel}</span>
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                    </div>
                </div>

                <div className="relative min-w-0 lg:col-span-7 lg:pl-6">
                    <a
                        href={STORE.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative block rotate-[1.5deg] bg-cream p-3 pb-3.5 text-ink transition-transform duration-500 hover:rotate-0 sm:p-4 sm:pb-4"
                        aria-label="Buka lokasi Kue Bu Fili di Google Maps"
                    >
                        <span
                            className="tape -top-4 left-4 w-24 -rotate-6 sm:left-10 sm:w-[7.5rem]"
                            aria-hidden="true"
                        />
                        <span
                            className="tape -top-3 right-4 w-24 rotate-[8deg] sm:right-8 sm:w-[7.5rem]"
                            aria-hidden="true"
                        />
                        <span className="block aspect-[16/10] overflow-hidden">
                            <img
                                src={gMapsLocation}
                                alt="Peta lokasi Kue Bu Fili di Griya Benowo Indah, Surabaya"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                loading="lazy"
                            />
                        </span>
                        <span className="mt-3 flex flex-col gap-1 px-1 min-[460px]:flex-row min-[460px]:items-baseline min-[460px]:justify-between min-[460px]:gap-3 sm:mt-3.5">
                            <span className="font-display-wonky text-base leading-snug sm:text-lg">
                                Kue Bu Fili, Surabaya
                            </span>
                            <span className="whitespace-nowrap text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink/55 sm:text-xs sm:tracking-[0.16em]">
                                Ketuk untuk navigasi →
                            </span>
                        </span>
                    </a>
                </div>
            </div>
        </section>
    );
}

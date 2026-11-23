import gMapsLocation from '../../assets/gmaps-location.jpg';
import { GoogleMapsIcon } from './HeroSection';

export function LocationSections() {
    return (
    <section id="visit" className="px-6 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[32px] bg-[#201d18] text-white">
        <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-12 lg:p-16">
            <h2 className="mt-5 font-serif text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">Temukan kami<br />di Google Maps.</h2>
            <div className="mt-10">
                <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/40">Lokasi</p>
                <p className="mt-3 leading-7">Griya Benowo Indah Blk. H No.25<br />Kec. Pakal, Surabaya, Jawa Timur </p>
                </div>
            </div>
            <a
                href="https://maps.app.goo.gl/jJq61Y9PhBJYCiw7A"
                target="_blank"
                rel="noreferrer"
                className="button-secondary mt-10 inline-flex items-center gap-3 rounded-full bg-[#f8c820] px-6 py-3.5 text-sm font-bold text-[#201d18] transition hover:bg-white"
            >
                Buka di Google Maps
                <GoogleMapsIcon className="ml-1 h-5 w-5" />
            </a>
            </div>
            <a
            href="https://maps.app.goo.gl/jJq61Y9PhBJYCiw7A"
            target="_blank"
            rel="noreferrer"
            className="relative block min-h-[430px] overflow-hidden"
            aria-label="Buka lokasi Kue Bu Fili di Google Maps"
            >
            <img
                src={gMapsLocation}
                alt="Lokasi Kue Bu Fili di Google Maps"
                className="absolute inset-0 h-full w-full object-cover"
            />
            </a>
        </div>
        </div>
    </section>
    );
}
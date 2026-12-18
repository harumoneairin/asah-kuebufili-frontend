import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import roughMockup from '../assets/rough-mockup.webp';
import trayPhoto from '../assets/empat.jpg';
import { STORE, formatRupiah, getCatalogFacts } from '../utils/format';
import { GoogleMapsIcon, Scribble } from './icons';
import { useProducts } from '../contexts/ProductContext';
import { useStore } from '../contexts/StoreContext';

export function HeroSection() {
    const { products, isLoading } = useProducts();
    const { isStoreOpen } = useStore();
    const facts = getCatalogFacts(products);

    // Cari produk Bolen secara fleksibel (di kontrak API bisa tertulis 'Bolen' atau 'Bolen Pisang'),
    // lalu fallback ke produk pertama jika nama di Supabase berbeda.
    const bolen =
        products.find((product) => product.name?.toLowerCase().includes('bolen')) ??
        products[0];

    const bolenTen =
        bolen?.variants?.find((variant) => variant.pcs_per_box === 10) ??
        bolen?.variants?.[0];

    const pcsRangeText = facts
        ? facts.minPcs === facts.maxPcs
            ? `${facts.minPcs}`
            : `${facts.minPcs}–${facts.maxPcs}`
        : null;

    return (
        <section className="relative mx-auto max-w-[1360px] px-5 pb-20 pt-10 sm:px-8 lg:px-12 lg:pb-28 lg:pt-16">
            <div className="grid items-center gap-y-16 lg:grid-cols-12 lg:gap-x-8">
                {/* ---------- Teks ---------- */}
                <div className="relative z-10 lg:col-span-7 lg:pr-6">
                    {!isStoreOpen && (
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-sand px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em]">
                            <span className="h-2 w-2 rounded-full bg-red-600" aria-hidden="true" />
                            Toko sedang tutup sementara
                        </div>
                    )}

                    <h1 className="font-display mt-6 text-[clamp(3rem,9.2vw,8.4rem)] font-semibold leading-[0.86] tracking-[-0.045em]">
                        <span className="block">Toko Kue</span>
                        <span className="relative mt-1 inline-block pl-[0.01em]">
                            <span className="font-display-wonky font-medium">Bu Fili.</span>
                            <Scribble className="absolute -bottom-4 left-[0.9em] h-4 w-[calc(100%-0.9em)] text-butter" />
                        </span>
                    </h1>

                    <p className="mt-12 max-w-[30rem] text-base leading-[1.75] text-ink/65 sm:text-lg">
                        Kue bolen pisang keemasan, dibuat oleh tangan berpengalaman. Dengan
                        senang menyambut mulut — bersama remahan keju di atas dan cokelat lumer di
                        dalam.
                    </p>

                    <div className="mt-9 flex flex-wrap items-center gap-3">
                        <Link to="/menu" className="btn-primary">
                            Lihat menu kami!
                            <ArrowRight className="h-[18px] w-[18px]" />
                        </Link>
                        <a href={STORE.mapsUrl} target="_blank" rel="noreferrer" className="btn-ghost">
                            Temukan kami di Maps
                            <GoogleMapsIcon className="h-[18px] w-auto" />
                        </a>
                    </div>

                    {/* Fakta kecil — dihitung langsung dari data produk Supabase */}
                    <dl className="mt-12 grid max-w-[34rem] grid-cols-3 border-y border-ink/15 text-sm sm:mt-14">
                        <div className="flex flex-col justify-between py-3.5 pr-2.5 sm:py-4 sm:pr-4">
                            <dt className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink/45 sm:text-[0.68rem] sm:tracking-[0.16em]">
                                Jenis kue
                            </dt>
                            <dd className="font-display mt-1.5 whitespace-nowrap text-2xl font-semibold sm:text-3xl">
                                {!isLoading && facts ? facts.productCount : '—'}
                            </dd>
                        </div>
                        <div className="flex flex-col justify-between border-l border-ink/15 px-2.5 py-3.5 sm:px-4 sm:py-4">
                            <dt className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink/45 sm:text-[0.68rem] sm:tracking-[0.16em]">
                                Isi per kotak
                            </dt>
                            <dd className="font-display mt-1.5 whitespace-nowrap text-2xl font-semibold sm:text-3xl">
                                {!isLoading && pcsRangeText ? (
                                    <>
                                        {pcsRangeText}
                                        <span className="ml-1 font-sans text-xs font-semibold text-ink/50 sm:text-sm">
                                            pcs
                                        </span>
                                    </>
                                ) : (
                                    '—'
                                )}
                            </dd>
                        </div>
                        <div className="flex flex-col justify-between border-l border-ink/15 py-3.5 pl-2.5 sm:py-4 sm:pl-4">
                            <dt className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink/45 sm:text-[0.68rem] sm:tracking-[0.16em]">
                                Mulai dari
                            </dt>
                            <dd className="font-display mt-1.5 whitespace-nowrap text-2xl font-semibold sm:text-3xl">
                                {!isLoading && facts ? (
                                    <>
                                        {Math.round(facts.minPrice / 1000)}
                                        <span className="font-sans text-xs font-semibold text-ink/50 sm:text-sm">
                                            rb
                                        </span>
                                    </>
                                ) : (
                                    '—'
                                )}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* ---------- Kolase foto ---------- */}
                <div className="relative mx-auto w-full max-w-[520px] lg:col-span-5 lg:max-w-none">
                    <div
                        className="absolute inset-0 translate-x-4 translate-y-5 rounded-t-full rounded-b-[10px] bg-sand"
                        aria-hidden="true"
                    />

                    <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[10px] border-[1.5px] border-ink bg-sand">
                        <img
                            src={roughMockup}
                            alt="Pisang bolen keju cokelat tertata dalam kotak kemasan Kue Bu Fili"
                            className="h-full w-full object-cover"
                            fetchPriority="high"
                        />
                    </div>

                    <figure className="absolute -bottom-8 -left-2 w-[42%] -rotate-[7deg] bg-white p-2 pb-6 shadow-[0_18px_40px_-18px_rgb(32_29_24/0.55)] sm:-bottom-10 sm:-left-10 sm:pb-7">
                        <img
                            src={trayPhoto}
                            alt="Bolen baru keluar dari oven di atas loyang"
                            className="aspect-square w-full object-cover"
                        />
                    </figure>

                    {bolen && bolenTen && (
                        <Link
                            to="/menu"
                            className="price-tag absolute -right-1 top-[14%] rotate-[6deg] bg-butter text-ink transition-transform duration-300 hover:rotate-[2deg] sm:-right-6"
                            aria-label={`${bolen.name} isi ${bolenTen.pcs_per_box}, ${formatRupiah(bolenTen.price)}`}
                        >
                            <span className="block whitespace-nowrap text-[0.6rem] font-bold uppercase tracking-[0.14em] sm:text-[0.62rem] sm:tracking-[0.18em]">
                                {bolen.name} · isi {bolenTen.pcs_per_box}
                            </span>
                            <span className="font-display mt-0.5 block whitespace-nowrap text-xl font-semibold leading-none sm:text-2xl">
                                {formatRupiah(bolenTen.price)}
                            </span>
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}

import bolenPisangKeju from '../../assets/bolenPisangKeju.jpg';
import rotiBoy from '../../assets/rotiBoy.png';
import rotiCokelat from '../../assets/rotiCokelat.jpg';
import { ArrowRight } from 'lucide-react';

const products = [
    { name: 'Bolen Pisang Keju', detail: 'Pisang · Cokelat · Keju', price: 'Rp. 34.000', image: bolenPisangKeju },
    { name: 'Roti Boy', detail: 'Lembut di luar · Lumer di dalam', price: 'Rp. 30.000', image: rotiBoy },
    { name: 'Roti Cokelat', detail: 'Lapisan cokelat luar · Saus cokelat', price: 'Rp. 32.000', image: rotiCokelat },
]

export function FeaturedProducts() {
    return (
    <section id="bakes" className="px-6 py-24 sm:px-10 lg:px-16">
            <div className="mx-auto max-w-[1280px]">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div>
                <h2 className="mt-4 font-serif text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">Menu terlaris kami.</h2>
                </div>
                <a href="#" className="inline-flex items-center gap-2 text-sm font-bold underline decoration-[#f8c820] decoration-4 underline-offset-8">
                Lihat menu lengkap! <ArrowRight className="h-4 w-4" />
                </a>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
                {products.map((product, index) => (
                <article key={product.name} className="group">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-[#eee8dc]">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-[#f8c820] text-xs font-bold">0{index + 1}</span>
                    </div>
                    <div className="flex items-start justify-between gap-3 px-1 pt-5">
                    <div>
                        <h3 className="font-serif text-2xl font-bold">{product.name}</h3>
                        <p className="mt-1 text-sm text-black/50">{product.detail}</p>
                    </div>
                    <span className="rounded-full bg-[#f8c820]/25 px-3 py-1.5 text-sm font-bold">{product.price}</span>
                    </div>
                </article>
                ))}
            </div>
            </div>
        </section>
    );
}
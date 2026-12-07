import { useProducts } from '../../contexts/ProductContext';
import { BakeStar } from './icons';

const FALLBACK_NAMES = ['Bolen Pisang', 'Roti Boy', 'Roti Coklat', 'Donat', 'Cake Bolu'];

export function ProductTicker() {
    const { products } = useProducts();
    const names =
        products.length > 0 ? products.map((product) => product.name) : FALLBACK_NAMES;

    // Diduplikasi supaya animasi marquee berjalan mulus tanpa jeda
    const loop = [...names, ...names, ...names, ...names];

    return (
        <div className="relative z-10 -my-2 py-6" aria-label="Daftar kue kami">
            <div className="-mx-4 -rotate-[1.6deg] border-y-[1.5px] border-ink bg-butter py-3.5">
                <div className="flex w-max animate-marquee items-center hover:[animation-play-state:paused]">
                    {loop.map((name, index) => (
                        <span
                            key={`${name}-${index}`}
                            className="flex items-center"
                            aria-hidden={index >= names.length}
                        >
                            <span className="font-display-wonky whitespace-nowrap px-7 text-2xl font-medium sm:text-3xl">
                                {name}
                            </span>
                            <BakeStar className="h-4 w-4 shrink-0" />
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

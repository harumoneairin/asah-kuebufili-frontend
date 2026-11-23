import rough_mockup from '../../assets/rough-mockup.png';
import { ArrowRight } from 'lucide-react';
import type { SVGProps } from 'react';

export const GoogleMapsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="17"
    height="24"
    viewBox="0 0 256 367"
    {...props}
  >
    <path fill="#34A853" d="M70.585 271.865a371 371 0 0 1 28.911 42.642c7.374 13.982 10.448 23.463 15.837 40.31c3.305 9.308 6.292 12.086 12.714 12.086c6.998 0 10.173-4.726 12.626-12.035c5.094-15.91 9.091-28.052 15.397-39.525c12.374-22.15 27.75-41.833 42.858-60.75c4.09-5.354 30.534-36.545 42.439-61.156c0 0 14.632-27.035 14.632-64.792c0-35.318-14.43-59.813-14.43-59.813l-41.545 11.126l-25.23 66.451l-6.242 9.163l-1.248 1.66l-1.66 2.078l-2.914 3.319l-4.164 4.163l-22.467 18.304l-56.17 32.432z" />
    <path fill="#FBBC04" d="M12.612 188.892c13.709 31.313 40.145 58.839 58.031 82.995l95.001-112.534s-13.384 17.504-37.662 17.504c-27.043 0-48.89-21.595-48.89-48.825c0-18.673 11.234-31.501 11.234-31.501l-64.489 17.28z" />
    <path fill="#4285F4" d="M166.705 5.787c31.552 10.173 58.558 31.53 74.893 63.023l-75.925 90.478s11.234-13.06 11.234-31.617c0-27.864-23.463-48.68-48.81-48.68c-23.969 0-37.735 17.475-37.735 17.475v-57z" />
    <path fill="#1A73E8" d="M30.015 45.765C48.86 23.218 82.02 0 127.736 0c22.18 0 38.89 5.823 38.89 5.823L90.29 96.516H36.205z" />
    <path fill="#EA4335" d="M12.612 188.892S0 164.194 0 128.414c0-33.817 13.146-63.377 30.015-82.649l60.318 50.759z" />
  </svg>
);

export function HeroSection() {
  return (
    <section className="mx-auto grid min-h-[650px] max-w-[1600px] lg:grid-cols-[0.92fr_1.08fr]">
          <div className="relative flex items-center px-6 py-20 sm:px-10 lg:px-16 xl:px-24">
            <div className="relative z-10 max-w-2xl">
              <p className="eyebrow">Dipanggang dengan senyum,<br/> disajikan dengan hangat.</p>
              <h1 className="mt-7 font-serif text-[clamp(4.2rem,8vw,7.8rem)] font-semibold leading-[0.82] tracking-[-0.06em]">
                Periang<br />
                <span className="relative inline-block italic">
                  Harimu.
                  <svg className="absolute -bottom-5 left-0 w-full text-[#f8c820]" viewBox="0 0 350 18" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 13C80 2 247 3 347 9" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
              <p className="mt-12 max-w-lg text-base leading-7 text-black/60 sm:text-lg">
                Kue pastri bolen pisang keemasan, dibuat oleh tangan berpengalaman. Dengan senang menyambut mulut – bersama remahan keju di atas dan cokelat lumer di dalam.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a href="#bakes" className="button-primary">
                  Lihat menu kami!<ArrowRight className="h-5 w-5" />
                </a>

              <a href="#visit" className="button-secondary">
                Temukan kami di Maps
                <GoogleMapsIcon className="ml-1 h-5 w-5" />
              </a>
              </div>
            </div>
            <span className="absolute -left-14 bottom-2 h-44 w-44 rounded-full border-[28px] border-[#f8c820]/20" aria-hidden="true" />
          </div>

          <div className="relative min-h-[500px] overflow-hidden lg:rounded-bl-[80px]">
            <img src={rough_mockup} alt="Fresh croissants, sourdough and pastries on a wooden bakery table" className="h-full w-full object-cover" />
          </div>
        </section>
  );
}
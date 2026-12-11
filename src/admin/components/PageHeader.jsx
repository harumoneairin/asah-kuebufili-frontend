import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

// Judul halaman. Lonceng ada di AdminLayout (melayang), jadi beri ruang di kanan.
// backTo = tampilkan panah kembali di kiri judul.
export default function PageHeader({ title, subtitle, backTo }) {
  return (
    <header className="mb-5 pr-28 lg:pr-20">
      <div className="flex items-center gap-2.5">
        {backTo && (
          <Link
            to={backTo}
            aria-label="Kembali"
            className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-neutral-200/60"
          >
            <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </Link>
        )}
        <h1 className="text-2xl font-bold sm:text-[2rem]">{title}</h1>
      </div>
      {subtitle && <p className="mt-1 text-base text-neutral-600 sm:text-lg">{subtitle}</p>}
    </header>
  )
}

import { Image as ImageIcon, Layers } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import ToggleSwitch from '../ui/ToggleSwitch';
import { getPriceRange } from '../utils/format';

// Foto produk; jika kosong atau gagal dimuat tampilkan placeholder
function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 sm:aspect-square sm:w-[7.8125rem] sm:self-start">
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <ImageIcon className="h-9 w-9 text-neutral-400" aria-hidden="true" />
      )}
    </div>
  )
}

export default function ProductCard({ product, onToggle, onDelete }) {
  const variantCount = product.variants?.length ?? 0
  const priceRange = getPriceRange(product.variants)

  return (
    <article className="flex w-full min-w-0 flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.05)] sm:p-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-4">
        <ProductImage src={product.image_url} alt={product.name} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-md font-semibold sm:text-lg">{product.name}</h2>
          <p className="text-[0.8125rem] font-semibold text-brand-700 sm:text-base">{priceRange ?? 'Belum ada varian'}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[0.8125rem] text-neutral-600 sm:gap-1.5 sm:text-[0.9375rem]">
            <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            {variantCount} varian
          </p>
          <span
            className={`mt-1 inline-block rounded-full px-2 py-px text-xs font-medium sm:mt-1.5 sm:px-3 sm:py-1 sm:text-sm ${
              product.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {product.is_available ? 'Tersedia' : 'Tidak Tersedia'}
          </span>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-1 sm:gap-2 -mx-1.5 sm:mx-0">
        <Button as={Link} to={`/admin/products/${product.id}/edit`} variant="dark" size="sm" className="!px-2 !py-1 !text-xs !rounded-lg sm:!px-4 sm:!py-2 sm:!text-sm sm:!rounded-xl">
          Edit
        </Button>
        <Button variant="dangerSolid" size="sm" className="!px-2 !py-1 !text-xs !rounded-lg sm:!px-4 sm:!py-2 sm:!text-sm sm:!rounded-xl" onClick={() => onDelete(product)}>
          Hapus
        </Button>
        <div className="ml-auto pl-3 sm:pl-0">
          <ToggleSwitch
            compact
            id={`available-${product.id}`}
            checked={product.is_available}
            onChange={(next) => onToggle(product, next)}
            label={`Ketersediaan ${product.name}`}
          />
        </div>
      </div>
    </article>
  )
}

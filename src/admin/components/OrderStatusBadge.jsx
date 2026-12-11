// Label + warna status pesanan. Warna selaras dengan ikon kartu di Dashboard.
const ORDER_STATUS_META = {
  BELUM_DIBAYAR: { label: 'Belum Dibayar', className: 'bg-amber-100 text-amber-800' },
  MENUNGGU_KONFIRMASI: { label: 'Menunggu Konfirmasi', className: 'bg-blue-100 text-blue-800' },
  LUNAS: { label: 'Lunas', className: 'bg-violet-100 text-violet-800' },
  DIPROSES: { label: 'Diproses', className: 'bg-cyan-100 text-cyan-800' },
  SELESAI: { label: 'Selesai', className: 'bg-green-100 text-green-800' },
  DIBATALKAN: { label: 'Dibatalkan', className: 'bg-red-100 text-red-800' },
}

export default function OrderStatusBadge({ status, large = false, className = '' }) {
  const meta = ORDER_STATUS_META[status] ?? { label: status, className: 'bg-neutral-100 text-neutral-700' }
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full font-bold ${
        large ? 'px-3.5 py-1.5 text-sm sm:text-lg' : 'px-2.5 py-1 text-[0.6875rem] uppercase leading-none tracking-wide sm:text-xs md:px-3.5 md:py-1.5 md:text-sm'
      } ${meta.className} ${className}`}
    >
      {meta.label}
    </span>
  )
}
  
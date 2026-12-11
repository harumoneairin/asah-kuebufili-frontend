// Tombol tanpa border, dibedakan lewat warna (kecuali `outline` khusus tombol unggah).
// primary = coklat penuh, soft = coklat muda, neutral = abu, danger = merah muda.
const VARIANTS = {
  primary: 'bg-[#EFC356] text-black hover:bg-[#EFC356]/70',
  soft: 'bg-brand-100 text-brand-700 hover:bg-brand-100/70',
  neutral: 'bg-neutral-200 text-neutral-700 hover:bg-neutral-200',
  danger: 'bg-red-50 text-red-600 hover:bg-red-100',
  outline: 'border border-brand-700 bg-transparent text-brand-700 hover:bg-brand-50',
  dark: 'bg-neutral-900 text-white hover:bg-neutral-700',
  dangerSolid: 'bg-red-600 text-white hover:bg-red-800',
  // aksi status pesanan (Detail Pesanan)
  warning: 'bg-amber-200 text-amber-950 hover:bg-amber-300',
  slate: 'bg-slate-600 text-white hover:bg-slate-700',
  info: 'bg-blue-500 text-white hover:bg-blue-600',
  success: 'bg-green-500 text-white hover:bg-green-600',
}

const SIZES = {
  md: 'px-5 py-2.5 text-[0.9375rem] sm:py-3 sm:text-base',
  sm: 'px-3 py-1.5 text-sm sm:px-4 sm:py-2 sm:text-[0.9375rem]',
}

// `as` boleh diisi Link dari react-router untuk tombol yang berpindah halaman
export default function Button({ as: Component = 'button', variant = 'primary', size = 'md', className = '', type, ...props }) {
  return (
    <Component
      type={Component === 'button' ? (type ?? 'button') : undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  )
}

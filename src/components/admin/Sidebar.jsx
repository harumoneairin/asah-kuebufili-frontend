import { ChefHat, Home, Inbox, LogOut, Package, SlidersHorizontal } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { clearToken } from '../../utils/auth'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: Home, end: true },
  { to: '/admin/orders', label: 'Pesanan', icon: Inbox },
  { to: '/admin/products', label: 'Produk', icon: Package },
  { to: '/admin/store-settings', label: 'Pengaturan Toko', icon: SlidersHorizontal },
]

// compact = versi dropdown untuk HP (header kecil, tanpa latar sendiri)
export default function Sidebar({ onNavigate, compact = false }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearToken()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className={compact ? 'flex flex-col' : 'flex h-full flex-col rounded-2xl bg-sidebar px-4 py-8'}>
      {compact ? (
        <div className="mb-2 flex items-center gap-2.5 border-b border-neutral-200 px-1.5 pb-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar">
            <ChefHat className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight">Kue Bu Fili</p>
            <p className="text-[13px] text-neutral-600">Home Bakery</p>
          </div>
        </div>
      ) : (
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <ChefHat className="h-8 w-8" />
          </div>
          <p className="text-xl font-bold leading-tight">Kue Bu Fili</p>
          <p className="text-sm text-neutral-600">Home Bakery</p>
        </div>
      )}

      <nav className={`flex flex-col gap-1.5 ${compact ? '' : 'flex-1 gap-2'}`} aria-label="Menu admin">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl py-3 font-medium transition-colors ${
                compact ? 'px-3.5 text-[15px]' : 'px-4 text-base'
              } ${
                isActive ? 'bg-brand-100 text-brand-700' : 'text-neutral-700 hover:bg-neutral-200/60'
              }`
            }
          >
            <Icon className={compact ? 'h-[18px] w-[18px]' : 'h-5 w-5'} />
            {label}
          </NavLink>
        ))}
      </nav>

      {compact && <div className="my-2 h-px bg-neutral-200" />}
      <button
        type="button"
        onClick={handleLogout}
        className={`flex items-center gap-3 rounded-xl py-3 font-medium text-neutral-700 transition-colors hover:bg-neutral-200/60 ${
          compact ? 'px-3.5 text-[15px]' : 'px-4 text-base'
        }`}
      >
        <LogOut className={compact ? 'h-[18px] w-[18px]' : 'h-5 w-5'} />
        Keluar
      </button>
    </div>
  )
}

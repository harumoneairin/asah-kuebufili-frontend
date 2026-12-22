import { Home, Inbox, LogOut, Package, SlidersHorizontal } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clearToken } from '../utils/auth';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: Home, end: true },
  { to: '/admin/orders', label: 'Pesanan', icon: Inbox },
  { to: '/admin/products', label: 'Produk', icon: Package },
  { to: '/admin/store-settings', label: 'Pengaturan Toko & Akun', icon: SlidersHorizontal },
]

// compact = versi dropdown untuk HP (header kecil, tanpa latar sendiri)
export default function Sidebar({ onNavigate, compact = false }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    clearToken()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className={compact ? 'flex flex-col' : 'flex h-full flex-col rounded-2xl bg-sidebar-bg px-4 py-8'}>
      {compact ? (
        <div className="mb-2 flex items-center gap-2.5 border-b border-neutral-200 px-1.5 pb-2.5">
          <img src="/logo.png" alt="Logo Kue Bu Fili" className="h-11 w-11 shrink-0 object-contain" />
          <div>
            <p className={`text-base font-bold leading-tight ${compact ? 'text-black' : 'text-white'}`}>Kue Bu Fili</p>
            <p className={`text-[0.8125rem] ${compact ? 'text-neutral-600' : 'text-white'}`}>Home Bakery</p>
          </div>
        </div>
      ) : (
        <div className="mb-8 flex flex-col items-center text-center">
          <img src="/logo.png" alt="Logo Kue Bu Fili" className="mb-4 h-24 w-24 object-contain" />
          <p className="text-xl font-bold leading-tight text-white">Kue Bu Fili</p>
          <p className="text-sm text-white">Home Bakery</p>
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
                compact ? 'px-3.5 text-[0.9375rem]' : 'px-4 text-base'
              } ${
                isActive
                  ? compact
                    ? 'bg-brand-100 text-brand-700'
                    : 'bg-brand-100/80 text-black'
                  : compact
                    ? 'text-black hover:bg-neutral-200/60'
                    : 'text-white hover:bg-white/10'
              }`
            }
          >
            <Icon className={compact ? 'h-[1.125rem] w-[1.125rem] shrink-0' : 'h-5 w-5 shrink-0'} />
            {label}
          </NavLink>
        ))}
      </nav>

      {compact && <div className="my-2 h-px bg-neutral-200" />}
      <button
        type="button"
        onClick={handleLogout}
        className={`flex items-center gap-3 rounded-xl py-3 font-medium transition-colors ${
          compact
            ? 'px-3.5 text-[0.9375rem] text-black hover:bg-neutral-200/60'
            : 'px-4 text-base text-white hover:bg-white/10'
        }`}
      >
        <LogOut className={compact ? 'h-[1.125rem] w-[1.125rem]' : 'h-5 w-5'} />
        Keluar
      </button>
    </div>
  )
}

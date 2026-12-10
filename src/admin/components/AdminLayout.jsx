import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '../utils/auth';
import NotificationBell from './NotificationBell';
import Sidebar from './Sidebar';

// Kerangka halaman admin. Hanya bisa dibuka jika sudah login.
// Lonceng (dan tombol menu di HP) melayang di pojok kanan atas, tidak ikut scroll.
export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  if (!getToken()) return <Navigate to="/admin/login" replace />

  return (
    <div className="admin-root min-h-screen lg:flex lg:gap-6 lg:p-6">
      {/* Sidebar desktop */}
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-6 h-[calc(100vh-3rem)]">
          <Sidebar />
        </div>
      </aside>

      {/* Lonceng + hamburger, selalu terlihat */}
      <div className="fixed right-4 top-4 z-40 flex items-center gap-2 lg:right-8 lg:top-6">
        <NotificationBell onOpen={() => setMenuOpen(false)} />
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          className="flex h-[2.625rem] w-[2.625rem] items-center justify-center rounded-xl bg-white shadow-[0_1px_6px_rgba(0,0,0,0.14)] lg:hidden"
        >
          {menuOpen ? <X className="h-[1.125rem] w-[1.125rem]" /> : <Menu className="h-[1.125rem] w-[1.125rem]" />}
        </button>
      </div>

      {/* Menu dropdown (HP) */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-30 lg:hidden" onClick={() => setMenuOpen(false)} />
          <div className="fixed right-4 top-[4.0625rem] z-40 w-60 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.10)] lg:hidden">
            <Sidebar compact onNavigate={() => setMenuOpen(false)} />
          </div>
        </>
      )}

      <div className="min-w-0 flex-1 px-4 pb-10 pt-4 lg:px-2 lg:pt-2">
        <Outlet />
      </div>
    </div>
  )
}

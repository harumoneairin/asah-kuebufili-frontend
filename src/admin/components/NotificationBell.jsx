import { Bell } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getAdminOrders } from '../services/orderService';
import { formatRupiah } from '../utils/format';

const POLL_INTERVAL_MS = 30000 // polling tiap 30 detik (tanpa push)
const MAX_ITEMS = 5

// Lonceng: angka = unread_notification_count (pesanan MENUNGGU_KONFIRMASI yang belum dibuka).
// Klik -> daftar pesanan tersebut. Membuka detail pesanan menandai "sudah dilihat" (diatur BE).
export default function NotificationBell({ onOpen }) {
  const location = useLocation()
  const [count, setCount] = useState(0)
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  const apply = useCallback((data) => {
    const list = data?.orders ?? data?.items ?? []
    const unseen = list.filter((o) => o.status === 'MENUNGGU_KONFIRMASI' && o.is_seen === false)
    unseen.sort((x, y) => y.created_at.localeCompare(x.created_at))
    setItems(unseen)
    setCount(data?.unread_notification_count ?? unseen.length)
  }, [])

  // Gagal sesaat tidak perlu mengganggu admin; coba lagi di polling berikutnya
  const refresh = useCallback(() => getAdminOrders().then(apply).catch(() => {}), [apply])

  // Muat saat pertama, tiap 30 detik, dan setiap pindah halaman (mis. setelah membuka detail pesanan)
  useEffect(() => {
    let active = true
    const run = () =>
      getAdminOrders()
        .then((data) => active && apply(data))
        .catch(() => {})
    run()
    const timer = setInterval(run, POLL_INTERVAL_MS)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [apply, location.pathname])

  // Tutup saat klik di luar atau tekan Esc
  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      onOpen?.()
      refresh() // segarkan saat dibuka
    }
    setOpen((v) => !v)
  }

  const shown = items.slice(0, MAX_ITEMS)

  return (
    <div ref={wrapRef}>
      <button
        type="button"
        onClick={toggle}
        aria-label={count > 0 ? `Notifikasi, ${count} pesanan baru` : 'Notifikasi'}
        aria-haspopup="true"
        aria-expanded={open}
        className="cursor-pointer relative flex h-[2.625rem] w-[2.625rem] items-center justify-center rounded-xl bg-white text-neutral-800 shadow-[0_1px_6px_rgba(0,0,0,0.14)] transition-colors hover:bg-brand-50 lg:h-12 lg:w-12"
      >
        <Bell className="h-[1.125rem] w-[1.125rem] lg:h-5 lg:w-5" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[0.75rem] font-bold text-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifikasi"
          className="fixed right-4 top-[4.0625rem] z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_rgba(0,0,0,0.12)] lg:right-8 lg:top-[5.25rem]"
        >
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
            <h2 className="text-base font-bold sm:text-lg">Notifikasi</h2>
            {count > 0 && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 sm:text-sm">{count} baru</span>}
          </div>

          {shown.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-neutral-600 sm:text-base">Tidak ada pesanan baru.</p>
          ) : (
            <>
              <p className="px-4 pb-1 pt-3 text-sm text-neutral-600">Pesanan baru menunggu konfirmasi</p>
              <ul className="max-h-[50vh] overflow-y-auto">
                {shown.map((o) => (
                  <li key={o.order_code} className="border-b border-neutral-100 last:border-0">
                    <Link
                      to={`/admin/orders/${o.order_code}`}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-2.5 px-4 py-3 hover:bg-brand-50"
                    >
                      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate text-[0.9375rem] font-semibold sm:text-base">{o.order_code}</span>
                        <span className="block truncate text-sm text-neutral-600">
                          {o.customer_name} | {formatRupiah(o.total_amount)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <Link
            to="/admin/orders?status=MENUNGGU_KONFIRMASI"
            onClick={() => setOpen(false)}
            className="block border-t border-neutral-200 px-4 py-3 text-center text-[0.9375rem] font-semibold text-brand-700 hover:bg-brand-50 sm:text-base"
          >
            Lihat semua pesanan
          </Link>
        </div>
      )}
    </div>
  )
}

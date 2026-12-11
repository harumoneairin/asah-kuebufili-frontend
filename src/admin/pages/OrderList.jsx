import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Loader2, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import OrderStatusBadge from '../components/OrderStatusBadge'
import PageHeader from '../components/PageHeader'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { getErrorMessage } from '../services/api'
import { getAdminOrders } from '../services/orderService'
import { formatDateTime, formatRupiah, toWibDateKey } from '../utils/format'

const PAGE_SIZE = 12

function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 3) return [1, 2, 3, 4, 'gap-end', total]
  if (current >= total - 2) return [1, 'gap-start', total - 3, total - 2, total - 1, total]
  return [1, 'gap-start', current - 1, current, current + 1, 'gap-end', total]
}

const FILTERS = [
  { value: '', label: 'Semua' },
  { value: 'BELUM_DIBAYAR', label: 'Belum Dibayar' },
  { value: 'MENUNGGU_KONFIRMASI', label: 'Menunggu Konfirmasi' },
  { value: 'LUNAS', label: 'Lunas' },
  { value: 'DIPROSES', label: 'Diproses' },
  { value: 'SELESAI', label: 'Selesai' },
  { value: 'DIBATALKAN', label: 'Dibatalkan' },
]

const DATE_OPTIONS = [
  { value: 'all', label: 'Semua tanggal' },
  { value: 'today', label: 'Hari ini' },
  { value: '7d', label: '7 hari terakhir' },
  { value: '30d', label: '30 hari terakhir' },
  { value: 'month', label: 'Bulan ini' },
  { value: 'custom', label: 'Pilih tanggal...' },
]

const selectClass =
  'w-full appearance-none rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-9 text-[0.9375rem] outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 sm:py-3 sm:text-base'

// Rentang tanggal [dari, sampai] dalam "YYYY-MM-DD" (WIB); null = tanpa batas
function getRange(mode, from, to) {
  const today = toWibDateKey()
  const daysAgo = (n) => toWibDateKey(Date.now() - n * 86400000)
  if (mode === 'today') return [today, today]
  if (mode === '7d') return [daysAgo(6), today]
  if (mode === '30d') return [daysAgo(29), today]
  if (mode === 'month') return [`${today.slice(0, 7)}-01`, today]
  if (mode === 'custom') return [from || null, to || null]
  return [null, null]
}

export default function OrderList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status') ?? ''
  const status = FILTERS.some((f) => f.value === statusParam) ? statusParam : ''

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [query, setQuery] = useState('')
  const [dateMode, setDateMode] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [jumpTo, setJumpTo] = useState('')

  // Ambil semua pesanan sekali; filter, cari, urut, dan halaman dikerjakan di FE (kontrak belum punya parameter tsb)
  useEffect(() => {
    let active = true
    getAdminOrders()
      .then((data) => {
        if (!active) return
        setOrders(data?.orders ?? data?.items ?? [])
        setError(null)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Gagal memuat daftar pesanan.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const retry = () => {
    setLoading(true)
    setError(null)
    setReloadKey((k) => k + 1)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const [from, to] = getRange(dateMode, dateFrom, dateTo)
    const list = orders.filter((o) => {
      if (status && o.status !== status) return false
      if (q && !o.order_code.toLowerCase().includes(q) && !o.customer_name.toLowerCase().includes(q)) return false
      const day = toWibDateKey(o.created_at)
      if (from && day < from) return false
      if (to && day > to) return false
      return true
    })
    // Urut menurut tanggal pemesanan (created_at)
    return list.sort((a, b) => (sort === 'newest' ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at)))
  }, [orders, status, query, dateMode, dateFrom, dateTo, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  // Setiap perubahan filter/cari/urut kembali ke halaman 1
  const withReset = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const setStatus = (value) => {
    setSearchParams(value ? { status: value } : {}, { replace: true })
    setPage(1)
  }

  const goToPage = (next) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Ketik nomor halaman lalu Enter / klik Pergi; angka di luar rentang dibatasi ke halaman pertama/terakhir
  const submitJump = (e) => {
    e.preventDefault()
    const n = parseInt(jumpTo, 10)
    if (Number.isNaN(n)) return
    goToPage(Math.min(Math.max(n, 1), pageCount))
    setJumpTo('')
  }

  const resetFilters = () => {
    setQuery('')
    setDateMode('all')
    setDateFrom('')
    setDateTo('')
    setStatus('')
  }

  const isUnseen = (o) => o.status === 'MENUNGGU_KONFIRMASI' && o.is_seen === false

  return (
    <>
      <PageHeader title="Daftar Pesanan" subtitle="Kelola dan pantau pesanan pelanggan" />

      {/* Cari + filter tanggal */}
      <div className="mb-3 flex flex-col gap-2.5 sm:mb-4 sm:flex-row sm:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 sm:left-3.5 sm:h-5 sm:w-5" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => withReset(setQuery)(e.target.value)}
            placeholder="Cari kode pesanan atau nama pelanggan"
            aria-label="Cari pesanan"
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-9 pr-3 text-[0.9375rem] outline-none transition-colors placeholder:text-neutral-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 sm:py-3 sm:pl-11 sm:text-base"
          />
        </div>
        <div className="relative sm:w-56">
          <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600 sm:h-5 sm:w-5" aria-hidden="true" />
          <select value={dateMode} onChange={(e) => withReset(setDateMode)(e.target.value)} aria-label="Filter tanggal" className={selectClass}>
            {DATE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600" aria-hidden="true" />
        </div>
      </div>

      {dateMode === 'custom' && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm sm:mb-4 sm:text-base">
          <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(e) => withReset(setDateFrom)(e.target.value)} aria-label="Dari tanggal" className="rounded-xl border border-neutral-200 bg-white px-3 py-2 outline-none focus:border-brand-600" />
          <span className="text-neutral-500">s/d</span>
          <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(e) => withReset(setDateTo)(e.target.value)} aria-label="Sampai tanggal" className="rounded-xl border border-neutral-200 bg-white px-3 py-2 outline-none focus:border-brand-600" />
        </div>
      )}

      {/* Chip status (geser ke samping di HP) */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 sm:mb-5" role="tablist" aria-label="Filter status">
        {FILTERS.map((f) => {
          const active = status === f.value
          return (
            <button
              key={f.value || 'all'}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(f.value)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors sm:px-5 sm:py-2.5 sm:text-base ${
                active ? 'bg-[#EFC356] text-black' : 'bg-neutral-200/70 text-neutral-800 hover:bg-neutral-200'
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Jumlah + urutkan */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-neutral-600" aria-live="polite">
          <span className="font-bold text-neutral-900">{loading ? '–' : filtered.length}</span> pesanan
        </p>
        <label className="flex items-center gap-2 text-sm text-neutral-600 sm:text-base">
          Urutkan
          <span className="relative">
            <select
              value={sort}
              onChange={(e) => withReset(setSort)(e.target.value)}
              aria-label="Urutkan pesanan"
              className="appearance-none rounded-xl border border-neutral-200 bg-white py-1.5 pl-3 pr-8 text-sm font-medium text-neutral-900 outline-none focus:border-brand-600 sm:py-2 sm:text-[0.9375rem]"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
          </span>
        </label>
      </div>

      {loading && (
        <div className="flex items-center gap-3 py-16 text-neutral-500" role="status">
          <Loader2 className="h-5 w-5 animate-spin" /> Memuat pesanan...
        </div>
      )}

      {!loading && error && (
        <Card>
          <p className="mb-3 text-red-600" role="alert">{error}</p>
          <Button variant="soft" size="sm" onClick={retry}>Coba lagi</Button>
        </Card>
      )}

      {!loading && !error && filtered.length === 0 && (
        <Card>
          <p className="mb-1 font-semibold">{orders.length === 0 ? 'Belum ada pesanan.' : 'Tidak ada pesanan yang cocok.'}</p>
          {orders.length > 0 && (
            <>
              <p className="mb-3 text-neutral-600">Coba ubah kata kunci, status, atau tanggal.</p>
              <Button variant="soft" size="sm" onClick={resetFilters}>Reset filter</Button>
            </>
          )}
        </Card>
      )}

      {!loading && !error && filtered.length > 0 && (
        <>
          {/* Tabel (tablet/desktop) */}
          <div className="hidden overflow-x-auto rounded-2xl bg-white p-3 shadow-[0_2px_16px_rgba(0,0,0,0.05)] lg:block">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-sidebar text-[0.9375rem] font-semibold lg:text-base">
                  <th className="rounded-l-xl py-2 pl-9 pr-3">Kode Pesanan</th>
                  <th className="px-3 py-3">Pelanggan</th>
                  <th className="px-3 py-3">Tanggal Pemesanan</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="rounded-r-xl px-3 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.order_code} className={`border-b border-neutral-100 last:border-0 ${isUnseen(o) ? 'bg-brand-50/60' : ''}`}>
                    <td className="py-2 pl-3 pr-3">
                      <span className="flex items-center gap-2.5">
                        <span className="flex w-3.5 shrink-0 justify-center">
                          {isUnseen(o) && <span className="h-2.5 w-2.5 rounded-full bg-red-600" title="Belum dibuka" aria-label="Belum dibuka" />}
                        </span>
                        <span className={`whitespace-nowrap ${isUnseen(o) ? 'font-bold' : ''}`}>{o.order_code}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2">{o.customer_name}</td>
                    <td className="whitespace-nowrap px-3 py-2">{formatDateTime(o.created_at)}</td>
                    <td className="whitespace-nowrap px-3 py-2">{formatRupiah(o.total_amount)}</td>
                    <td className="px-3 py-2"><OrderStatusBadge status={o.status} className="md:text-sm" /></td>
                    <td className="px-3 py-2">
                      <Button as={Link} to={`/admin/orders/${o.order_code}`} variant="outline" size="sm">Detail</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu (HP) */}
          <ul className="flex flex-col gap-2.5 lg:hidden">
            {rows.map((o) => (
              <li key={o.order_code} className={`rounded-2xl p-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.05)] ${isUnseen(o) ? 'bg-brand-50' : 'bg-white'}`}>
                <div className="mb-1.5 flex items-start justify-between gap-2">
                  <p className={`flex min-w-0 items-center gap-2 text-[0.9375rem] ${isUnseen(o) ? 'font-bold' : 'font-semibold'}`}>
                    {isUnseen(o) && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" aria-label="Belum dibuka" />}
                    <span className="truncate">{o.order_code}</span>
                  </p>
                  <OrderStatusBadge status={o.status} />
                </div>
                <p className="text-[0.9375rem]">{o.customer_name}</p>
                <div className="mt-1 flex items-end justify-between gap-2">
                  <div className="text-sm text-neutral-600">
                    <p>{formatDateTime(o.created_at)}</p>
                    <p className="font-semibold text-neutral-900">{formatRupiah(o.total_amount)}</p>
                  </div>
                  <Button as={Link} to={`/admin/orders/${o.order_code}`} variant="outline" size="sm">Detail</Button>
                </div>
              </li>
            ))}
          </ul>

          {pageCount > 1 && (
            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-6">
            <nav className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" aria-label="Halaman">
              <Button variant="neutral" size="sm" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)} aria-label="Halaman sebelumnya">
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </Button>
              {getPageItems(currentPage, pageCount).map((item) =>
                typeof item === 'number' ? (
                  <Button
                    key={item}
                    variant={item === currentPage ? 'primary' : 'neutral'}
                    size="sm"
                    className="min-w-9"
                    onClick={() => goToPage(item)}
                    aria-label={`Halaman ${item}`}
                    aria-current={item === currentPage ? 'page' : undefined}
                  >
                    {item}
                  </Button>
                ) : (
                  <span key={item} className="px-1 text-neutral-500" aria-hidden="true">…</span>
                ),
              )}
              <Button variant="neutral" size="sm" disabled={currentPage === pageCount} onClick={() => goToPage(currentPage + 1)} aria-label="Halaman berikutnya">
                <span className="hidden sm:inline">Berikutnya</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </nav>
            <form onSubmit={submitJump} noValidate className="flex items-center gap-2 text-sm text-neutral-600 sm:text-base">
              <label htmlFor="jump-page">Ke halaman</label>
              <input
                id="jump-page"
                type="number"
                inputMode="numeric"
                min={1}
                max={pageCount}
                value={jumpTo}
                onChange={(e) => setJumpTo(e.target.value)}
                placeholder={`1-${pageCount}`}
                className="w-20 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-center text-sm outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 sm:py-2 sm:text-[0.9375rem]"
              />
              <Button type="submit" variant="neutral" size="sm">Terapkan</Button>
            </form>
            </div>
          )}
        </>
      )}
    </>
  )
}

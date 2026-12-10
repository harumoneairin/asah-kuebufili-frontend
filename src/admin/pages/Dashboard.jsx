import { BarChart3, Banknote, Clock, ExternalLink, Loader2, PackageOpen, Store, Wallet, XCircle, CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../admin/components/admin/PageHeader'
import Button from '../../admin/components/ui/Button'
import Card from '../../admin/components/ui/Card'
import { getErrorMessage } from '../../services/api'
import { getOrderSummary } from '../../services/orderService'
import { getStoreSettings } from '../../services/storeService'

// URL Streamlit (Dashboard Analitik) diisi di .env -> VITE_ANALYTICS_URL
const ANALYTICS_URL = import.meta.env.VITE_ANALYTICS_URL

const CARDS = [
  { status: 'BELUM_DIBAYAR', label: 'Belum Dibayar', icon: Wallet, tone: 'bg-orange-50 text-orange-600' },
  { status: 'MENUNGGU_KONFIRMASI', label: 'Menunggu Konfirmasi', icon: Clock, tone: 'bg-blue-50 text-blue-600' },
  { status: 'LUNAS', label: 'Lunas', icon: Banknote, tone: 'bg-violet-50 text-violet-600' },
  { status: 'DIPROSES', label: 'Sedang Diproses', icon: PackageOpen, tone: 'bg-teal-50 text-teal-600' },
  { status: 'DIBATALKAN', label: 'Dibatalkan', icon: XCircle, tone: 'bg-red-50 text-red-600' },
  { status: 'SELESAI', label: 'Selesai', icon: CheckCircle2, tone: 'bg-green-50 text-green-600' },
]

function StatusCard({ card, value, loading, hint }) {
  const Icon = card.icon
  return (
    <Link
      to={`/admin/orders?status=${card.status}`}
      className="flex h-full min-h-[6.875rem] items-center gap-3 rounded-2xl bg-white p-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.09)] sm:min-h-[9.0625rem] sm:gap-5 sm:p-5"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-14 sm:w-14 ${card.tone}`}>
        <Icon className="h-5 w-5 sm:h-7 sm:w-7" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.8125rem] leading-tight text-neutral-600 sm:text-lg">{card.label}</span>
        <span className="block text-2xl font-bold leading-tight sm:text-4xl">{loading ? '–' : value}</span>
        {hint && !loading && <span className="block text-xs font-medium text-brand-700 sm:text-sm">{hint}</span>}
      </span>
    </Link>
  )
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [store, setStore] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([getOrderSummary(), getStoreSettings().catch(() => null)])
      .then(([orderSummary, settings]) => {
        if (!active) return
        setSummary(orderSummary)
        setStore(settings)
        setError(null)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Gagal memuat ringkasan pesanan.'))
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

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Selamat datang, Admin!" />

      {store && (
        <Link
          to="/admin/store-settings"
          className={`mt-0 mb-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium sm:mt-1 sm:mb-10 sm:text-[0.9375rem] ${
            store.is_open ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          <Store className="h-4 w-4" aria-hidden="true" />
          {store.is_open ? 'Toko Buka' : 'Toko Tutup'}
        </Link>
      )}

      <div className="mb-4 flex items-baseline justify-between gap-3 sm:mb-5">
        <h2 className="text-lg font-semibold sm:text-xl">Ringkasan Pesanan</h2>
        {summary && !error && <p className="text-sm text-neutral-600 sm:text-base">Total {summary.total} pesanan</p>}
      </div>

      {error ? (
        <Card className="mb-5">
          <p className="mb-3 text-red-600" role="alert">{error}</p>
          <Button variant="soft" size="sm" onClick={retry}>Coba lagi</Button>
        </Card>
      ) : (
        <div className="mb-8 grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6" aria-busy={loading}>
          {CARDS.map((card) => (
            <StatusCard
              key={card.status}
              card={card}
              loading={loading}
              value={summary?.counts[card.status] ?? 0}
              hint={card.status === 'MENUNGGU_KONFIRMASI' && summary?.unseen > 0 ? `${summary.unseen} belum dilihat` : null}
            />
          ))}
        </div>
      )}
      {loading && !error && (
        <p className="sr-only" role="status">
          <Loader2 className="inline h-4 w-4 animate-spin" /> Memuat ringkasan...
        </p>
      )}

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 sm:items-center sm:gap-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 sm:h-14 sm:w-14">
              <BarChart3 className="h-5 w-5 sm:h-7 sm:w-7" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-semibold sm:text-2xl">Dashboard Analitik</h2>
              <p className="text-sm text-neutral-600 sm:text-base">Lihat omzet, produk terlaris, prediksi omzet, dan rekomendasi penjualan.</p>
              {!ANALYTICS_URL && <p className="mt-1 text-sm text-red-600">Alamat dashboard belum diatur (VITE_ANALYTICS_URL di .env).</p>}
            </div>
          </div>
          <Button
            as="a"
            href={ANALYTICS_URL || undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!ANALYTICS_URL}
            onClick={(e) => !ANALYTICS_URL && e.preventDefault()}
            className={`shrink-0 ${ANALYTICS_URL ? '' : 'pointer-events-none opacity-50'}`}
          >
            <ExternalLink className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            Buka Dashboard Analitik
          </Button>
        </div>
      </Card>
    </>
  )
}

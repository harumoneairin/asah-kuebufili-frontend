import { Loader2, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PageHeader from '../../admin/components/admin/PageHeader'
import ProductCard from '../../admin/components/admin/ProductCard'
import Button from '../../admin/components/ui/Button'
import Card from '../../admin/components/ui/Card'
import ConfirmDialog from '../../admin/components/ui/ConfirmDialog'
import Toast from '../../admin/components/ui/Toast'
import { getErrorMessage } from '../../services/api'
import { deleteProduct, getAdminProducts, setProductAvailability } from '../../services/productService'

export default function ProductList() {
  const location = useLocation()
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  // Toast dari halaman form (setelah simpan) dibawa lewat state router
  const [toast, setToast] = useState(location.state?.toast ?? null)
  const [toggleTarget, setToggleTarget] = useState(null) // { product, next }
  const [deleteTarget, setDeleteTarget] = useState(null) // product
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // Hapus state router agar toast tidak muncul lagi saat halaman di-refresh
    if (location.state?.toast) navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  useEffect(() => {
    let active = true
    getAdminProducts()
      .then((data) => {
        if (active) setProducts(data)
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err, 'Gagal memuat daftar produk.'))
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
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  // Pencarian di sisi FE (GET /admin/products tidak punya parameter search di kontrak)
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products
  }, [products, search])

  const confirmToggle = async () => {
    const { product, next } = toggleTarget
    setBusy(true)
    try {
      await setProductAvailability(product.id, next)
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, is_available: next } : p)))
      setToast({ type: 'success', message: `${product.name} ditandai ${next ? 'Tersedia' : 'Tidak Tersedia'}.` })
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Gagal mengubah ketersediaan produk.') })
    } finally {
      setBusy(false)
      setToggleTarget(null)
    }
  }

  const confirmDelete = async () => {
    const product = deleteTarget
    setBusy(true)
    try {
      const result = await deleteProduct(product.id)
      // Ambil ulang daftar: jika produk sudah pernah dipesan, server hanya menonaktifkannya
      setProducts(await getAdminProducts())
      setToast({
        type: 'success',
        message:
          result?.deleted_type === 'soft_delete'
            ? `${product.name} sudah pernah dipesan, jadi hanya ditandai Tidak Tersedia.`
            : `${product.name} berhasil dihapus.`,
      })
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Gagal menghapus produk.') })
    } finally {
      setBusy(false)
      setDeleteTarget(null)
    }
  }

  const header = <PageHeader title="Daftar Produk" subtitle="Kelola produk, varian, dan harga" />

  let content
  if (loading) {
    content = (
      <div className="flex items-center gap-3 py-16 text-neutral-500" role="status">
        <Loader2 className="h-5 w-5 animate-spin" /> Memuat produk...
      </div>
    )
  } else if (loadError) {
    content = (
      <Card>
        <p className="mb-4 text-red-600" role="alert">
          {loadError}
        </p>
        <Button variant="soft" onClick={retry}>
          Coba lagi
        </Button>
      </Card>
    )
  } else if (products.length === 0) {
    content = (
      <Card className="py-10 text-center">
        <p className="mb-4 text-neutral-600">Belum ada produk. Tambahkan produk pertama Anda.</p>
        <Button as={Link} to="/admin/products/new">
          <Plus className="h-4 w-4" /> Tambah Produk
        </Button>
      </Card>
    )
  } else if (visible.length === 0) {
    content = <p className="py-10 text-center text-neutral-500">Produk &ldquo;{search.trim()}&rdquo; tidak ditemukan.</p>
  } else {
    content = (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(310px,1fr))] sm:gap-4">
        {visible.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onToggle={(p, next) => setToggleTarget({ product: p, next })}
            onDelete={setDeleteTarget}
          />
        ))}
      </div>
    )
  }

  return (
    <>
      {header}

      <div className="mb-3 flex gap-2 sm:mb-4 sm:gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 sm:left-3.5 sm:h-5 sm:w-5 text-neutral-500" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari produk"
            placeholder="Cari nama produk..."
            className="w-full rounded-xl border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm outline-none sm:py-3 sm:pl-11 sm:text-base transition-colors placeholder:text-neutral-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15"
          />
        </div>
        <Button as={Link} to="/admin/products/new" className="shrink-0 !px-3 !py-2 text-sm sm:!px-5 sm:!py-3 sm:text-base">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="sm:hidden">Tambah</span>
          <span className="hidden sm:inline">Tambah Produk</span>
        </Button>
      </div>

      {content}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        tone={toggleTarget?.next ? 'success' : 'danger'}
        title={toggleTarget?.next ? 'Aktifkan Produk?' : 'Nonaktifkan Produk?'}
        message={
          toggleTarget?.next ? (
            <>
              <b>{toggleTarget?.product.name}</b> akan ditandai Tersedia dan dapat kembali dipesan.
            </>
          ) : (
            <>
              <b>{toggleTarget?.product.name}</b> akan ditandai Tidak Tersedia dan tidak dapat dipesan.
            </>
          )
        }
        confirmLabel={toggleTarget?.next ? 'Aktifkan' : 'Nonaktifkan'}
        loading={busy}
        onConfirm={confirmToggle}
        onCancel={() => setToggleTarget(null)}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        tone="danger"
        title="Hapus Produk?"
        message={
          <>
            <b>{deleteTarget?.name}</b> akan dihapus dan tidak lagi ditampilkan di katalog. Jika sudah pernah dipesan, produk hanya ditandai Tidak Tersedia.
          </>
        }
        confirmLabel="Hapus"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}

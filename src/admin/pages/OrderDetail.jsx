import { FileText, Image as ImageIcon, Loader2, Phone, User, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import OrderStatusBadge from '../../admin/components/admin/OrderStatusBadge'
import PageHeader from '../../admin/components/admin/PageHeader'
import Button from '../../admin/components/ui/Button'
import Card from '../../admin/components/ui/Card'
import ConfirmDialog from '../../admin/components/ui/ConfirmDialog'
import Toast from '../../admin/components/ui/Toast'
import { getErrorMessage } from '../../services/api'
import { getAdminOrderDetail, updateOrderStatus, uploadPaymentProof } from '../../services/orderService'
import { formatDateTime, formatRupiah } from '../../utils/format'
import { formatWhatsappDisplay } from '../../utils/phone'
import { validateImageFile } from '../../utils/validation'

const PRIMARY_ACTION = {
  BELUM_DIBAYAR: { label: 'Unggah Bukti', variant: 'warning', kind: 'upload' },
  MENUNGGU_KONFIRMASI: { label: 'Konfirmasi Lunas', variant: 'slate', kind: 'confirm-paid' },
  LUNAS: { label: 'Proses Pesanan', variant: 'info', kind: 'status', next: 'DIPROSES', done: 'Pesanan mulai diproses.' },
  DIPROSES: { label: 'Tandai Selesai', variant: 'success', kind: 'status', next: 'SELESAI', done: 'Pesanan ditandai selesai.' },
}
const CANCELLABLE = ['BELUM_DIBAYAR', 'MENUNGGU_KONFIRMASI', 'LUNAS', 'DIPROSES']
const UPLOADER_LABEL = { BUYER: 'Pelanggan', ADMIN: 'Admin' }

// Teks riwayat; baris yang waktunya belum ada dari server tidak ditampilkan
function buildTimeline(order) {
  return [
    ['Pemesanan', order.created_at],
    ['Pembayaran', order.paid_at ?? order.payment_proof_uploaded_at],
    ['Dikonfirmasi', order.confirmed_at],
    ['Diproses', order.processed_at],
    ['Selesai', order.completed_at],
    ['Pembatalan', order.cancelled_at],
  ].filter(([, at]) => Boolean(at))
}

function ProofPreview({ src, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Bukti pembayaran" className="relative max-h-full w-full max-w-md rounded-2xl bg-white p-3 shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
        <button type="button" onClick={onClose} aria-label="Tutup" className="absolute -top-3 -right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-[0_1px_6px_rgba(0,0,0,0.25)] hover:bg-neutral-100">
          <X className="h-5 w-5" />
        </button>
        <img src={src} alt="Bukti pembayaran" className="mx-auto max-h-[80vh] w-auto max-w-full rounded-xl object-contain" />
      </div>
    </div>
  )
}

function OrderDetailContent({ code }) {
  const fileInputRef = useRef(null)
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [busy, setBusy] = useState(false) // ada aksi yang sedang berjalan
  const [dialog, setDialog] = useState(null) // 'paid' | 'cancel'
  const [waDialog, setWaDialog] = useState(null) // { url, message }
  const [previewOpen, setPreviewOpen] = useState(false)
  const [proofFile, setProofFile] = useState(null) // { file, preview } dipilih tapi belum dikirim
  const [cancelReason, setCancelReason] = useState('')
  const [toast, setToast] = useState(null)

  // Lepas object URL pratinjau saat diganti / halaman ditutup
  const previewRef = useRef(null)
  useEffect(() => {
    previewRef.current = proofFile?.preview ?? null
  }, [proofFile])
  useEffect(() => () => previewRef.current && URL.revokeObjectURL(previewRef.current), [])

  useEffect(() => {
    let active = true
    getAdminOrderDetail(code)
      .then((data) => {
        if (!active) return
        setOrder(data)
        setError(null)
      })
      .catch((err) => {
        if (active) setError({ notFound: err?.response?.status === 404, message: getErrorMessage(err, 'Gagal memuat detail pesanan.') })
      })
    return () => {
      active = false
    }
  }, [code, reloadKey])

  const reload = () => setReloadKey((k) => k + 1)

  const header = <PageHeader title="Detail Pesanan" subtitle="Lihat informasi lengkap dan kelola pesanan" backTo="/admin/orders" />

  if (error && !order) {
    return (
      <>
        {header}
        <Card>
          <p className="mb-4 text-red-600" role="alert">{error.notFound ? 'Pesanan tidak ditemukan.' : error.message}</p>
          <div className="flex gap-2.5">
            {!error.notFound && <Button variant="soft" size="sm" onClick={() => { setError(null); reload() }}>Coba lagi</Button>}
            <Button as={Link} to="/admin/orders" variant="neutral" size="sm">Kembali ke daftar pesanan</Button>
          </div>
        </Card>
      </>
    )
  }

  if (!order) {
    return (
      <>
        {header}
        <div className="flex items-center gap-3 py-16 text-neutral-500" role="status">
          <Loader2 className="h-5 w-5 animate-spin" /> Memuat pesanan...
        </div>
      </>
    )
  }

  // ---- aksi ----
  const run = async (task, successMessage) => {
    setBusy(true)
    try {
      const result = await task()
      if (successMessage) setToast({ type: 'success', message: successMessage })
      reload()
      return result
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Aksi gagal. Coba lagi.') })
      return null
    } finally {
      setBusy(false)
      setDialog(null)
    }
  }

  // Setelah Lunas / Selesai, BE mengembalikan link WhatsApp berisi template. Dibuka lewat tombol agar tidak diblokir browser.
  const offerWhatsapp = (result, message) => {
    if (result?.whatsapp_redirect_url) setWaDialog({ url: result.whatsapp_redirect_url, message })
  }

  const handlePrimary = async () => {
    const action = PRIMARY_ACTION[order.status]
    if (action.kind === 'upload') submitProof()
    else if (action.kind === 'confirm-paid') setDialog('paid')
    else {
      const result = await run(() => updateOrderStatus(order.order_code, action.next), action.done)
      if (action.next === 'SELESAI') offerWhatsapp(result, 'Pesanan sudah selesai. Buka WhatsApp dengan pesan yang sudah terisi, tinggal tekan Kirim.')
    }
  }

  const confirmPaid = async () => {
    const result = await run(() => updateOrderStatus(order.order_code, 'LUNAS'), 'Pembayaran dikonfirmasi. Status menjadi Lunas.')
    offerWhatsapp(result, 'Pembayaran sudah dikonfirmasi. Buka WhatsApp dengan pesan yang sudah terisi, tinggal tekan Kirim.')
  }

  const confirmCancel = () => run(() => updateOrderStatus(order.order_code, 'DIBATALKAN', cancelReason.trim()), 'Pesanan dibatalkan.')

  // Pilih File hanya memilih & menampilkan pratinjau; tidak mengirim apa pun
  const handleFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImageFile(file)
    if (problem) {
      setToast({ type: 'error', message: problem })
      return
    }
    setProofFile((prev) => {
      if (prev) URL.revokeObjectURL(prev.preview)
      return { file, preview: URL.createObjectURL(file) }
    })
  }

  // Kirim bukti setelah admin menekan "Unggah Bukti"
  async function submitProof() {
    if (!proofFile) return
    const result = await run(() => uploadPaymentProof(order.order_code, proofFile.file), 'Bukti pembayaran berhasil diunggah.')
    if (result) setProofFile(null)
  }

  const openCancel = () => {
    setCancelReason('')
    setDialog('cancel')
  }

  const action = PRIMARY_ACTION[order.status]
  const canCancel = CANCELLABLE.includes(order.status)
  const hasProof = Boolean(order.payment_proof_url)
  const timeline = buildTimeline(order)
  const phone = formatWhatsappDisplay(order.customer_wa)

  return (
    <>
      {header}

      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFile} />

      {/* Kode + status + aksi */}
      <div className="mb-5 mt-8 flex flex-wrap items-center gap-x-3 gap-y-3 sm:mb-6 sm:mt-10">
        <span className="rounded-xl bg-sidebar px-3.5 py-2 text-lg font-bold sm:px-4 sm:text-2xl">{order.order_code}</span>
        <OrderStatusBadge status={order.status} large />

        {(action || canCancel) && (
          <div className="flex w-full gap-2.5 sm:ml-auto sm:w-auto">
            {action && (
              <Button
                variant={action.variant}
                disabled={busy || (action.kind === 'upload' && !proofFile)}
                title={action.kind === 'upload' && !proofFile ? 'Pilih file bukti pembayaran dulu' : undefined}
                onClick={handlePrimary}
                className="flex-1 sm:flex-none"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {action.label}
              </Button>
            )}
            {canCancel && (
              <Button variant="dangerSolid" disabled={busy} onClick={openCancel} className="flex-1 sm:flex-none">
                Batalkan
              </Button>
            )}
          </div>
        )}

        {order.status === 'DIBATALKAN' && (order.cancelled_by || order.cancel_reason) && (
          <p className="w-full text-sm text-neutral-600 sm:ml-auto sm:w-auto sm:text-right sm:text-base">
            {order.cancelled_by && (
              <>
                Dibatalkan oleh
                <span className="block text-lg font-bold text-red-700 sm:text-xl">{order.cancelled_by === 'ADMIN' ? 'Admin' : 'Pelanggan'}</span>
              </>
            )}
            {order.cancel_reason && <span className="mt-0.5 block max-w-xs break-words text-[0.9375rem] italic sm:ml-auto">Alasan: {order.cancel_reason}</span>}
          </p>
        )}
      </div>

      {/* Data pelanggan + bukti pembayaran */}
      <div className="mb-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-8">
        <section>
          <h2 className="mb-3 text-lg font-bold sm:text-2xl">Data Pelanggan</h2>
          <ul className="flex flex-col gap-3 text-base sm:text-lg">
            <li className="flex items-center gap-3">
              <User className="h-5 w-5 shrink-0 text-neutral-600" aria-hidden="true" />
              {order.customer_name}
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-neutral-600" aria-hidden="true" />
              {phone}
              <a
                href={`https://wa.me/${String(order.customer_wa).replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Hubungi pelanggan lewat WhatsApp"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500 text-white hover:bg-green-600"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
            <li className="flex items-start gap-3 italic text-neutral-600">
              <FileText className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{order.notes?.trim() || 'Tidak ada catatan.'}</span>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold sm:text-2xl lg:text-right">Bukti Pembayaran</h2>
          {hasProof ? (
            <div className="flex items-center gap-4 rounded-2xl bg-white p-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.05)] sm:p-4">
              <button type="button" onClick={() => setPreviewOpen(true)} aria-label="Lihat bukti pembayaran" className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-36 sm:w-28">
                <img src={order.payment_proof_url} alt="Bukti pembayaran" className="h-full w-full object-cover object-top" />
              </button>
              <div className="min-w-0">
                <p className="font-bold">Diunggah oleh:</p>
                <p className="mb-3 text-neutral-700">{UPLOADER_LABEL[order.payment_proof_uploaded_by] ?? '-'}</p>
                <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>Lihat Bukti</Button>
              </div>
            </div>
          ) : order.status === 'BELUM_DIBAYAR' ? (
            <div className="flex items-center gap-4 rounded-2xl bg-white p-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.05)] sm:p-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-28">
                {proofFile ? (
                  <img src={proofFile.preview} alt="Pratinjau bukti pembayaran" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-9 w-9 text-neutral-500" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                {proofFile ? (
                  <>
                    <p className="font-bold">File dipilih</p>
                    <p className="mb-1 line-clamp-2 break-all text-sm text-neutral-600" title={proofFile.file.name}>{proofFile.file.name}</p>
                    <p className="mb-2.5 text-sm text-neutral-600">Tekan <b>Unggah Bukti</b> untuk mengirim.</p>
                  </>
                ) : (
                  <>
                    <p className="font-bold">Belum dilakukan pembayaran.</p>
                    <p className="mb-2.5 text-sm text-neutral-600">Anda dapat mengunggah bukti pembayaran atas nama pelanggan jika diperlukan.</p>
                  </>
                )}
                <Button variant="outline" size="sm" disabled={busy} onClick={() => fileInputRef.current?.click()}>
                  {proofFile ? 'Ganti File' : 'Pilih File'}
                </Button>
              </div>
            </div>
          ) : (
            <p className="block w-fit rounded-2xl bg-white px-4 py-3 italic shadow-[0_2px_16px_rgba(0,0,0,0.05)] lg:ml-auto">Belum dilakukan pembayaran.</p>
          )}
        </section>
      </div>

      {/* Riwayat teks */}
      <dl className="mb-6 flex flex-col gap-1.5 text-[0.9375rem] italic sm:mb-8 sm:gap-2 sm:text-base">
        {timeline.map(([label, at]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="text-neutral-500">{formatDateTime(at)}</dd>
          </div>
        ))}
      </dl>

      {/* Rincian pesanan */}
      <h2 className="mb-3 text-lg font-bold sm:text-2xl">Rincian Pesanan</h2>

      <div className="hidden overflow-x-auto rounded-2xl bg-white p-3 shadow-[0_2px_16px_rgba(0,0,0,0.05)] lg:block">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-sidebar text-[0.9375rem] font-semibold lg:text-base">
              <th className="rounded-l-xl px-4 py-3">Produk</th>
              <th className="px-3 py-3">Varian</th>
              <th className="px-3 py-3 text-center">Jumlah Kotak</th>
              <th className="px-3 py-3 text-center">Total Pcs</th>
              <th className="px-3 py-3 text-center">Harga/Kotak</th>
              <th className="rounded-r-xl px-4 py-3 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it, i) => (
              <tr key={`${it.variant_name}-${i}`} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3">{it.product_name}</td>
                <td className="px-3 py-3">{it.variant_name}</td>
                <td className="px-3 py-3 text-center">{it.box_count}</td>
                <td className="px-3 py-3 text-center">{it.quantity} pcs</td>
                <td className="whitespace-nowrap px-3 py-3 text-center">{formatRupiah(it.price)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">{formatRupiah(it.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-2.5 lg:hidden">
        {order.items.map((it, i) => (
          <li key={`${it.variant_name}-${i}`} className="rounded-2xl bg-white p-3.5 shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{it.product_name}</p>
                <p className="text-[0.9375rem] text-neutral-600">{it.variant_name}</p>
              </div>
              <p className="whitespace-nowrap font-semibold">{formatRupiah(it.subtotal)}</p>
            </div>
            <p className="mt-1.5 text-[0.9375rem] text-neutral-600">
              {it.box_count} kotak × {formatRupiah(it.price)} | {it.quantity} pcs
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-4 flex items-baseline justify-end gap-4 px-1 sm:gap-8 sm:px-4">
        <span className="text-neutral-600 sm:text-lg">Total Pembayaran</span>
        <span className="text-lg font-bold sm:text-xl">{formatRupiah(order.total_amount)}</span>
      </p>

      {/* Popup */}
      <ConfirmDialog
        open={dialog === 'paid'}
        title="Konfirmasi Pembayaran?"
        message={`Pastikan bukti pembayaran sudah diperiksa dan sesuai dengan total ${formatRupiah(order.total_amount)}. Status pesanan akan berubah menjadi Lunas.`}
        confirmLabel="Ya, Lunas"
        cancelLabel="Periksa Lagi"
        tone="success"
        loading={busy}
        onConfirm={confirmPaid}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === 'cancel'}
        title="Batalkan Pesanan?"
        message={
          hasProof
            ? 'Pesanan akan dibatalkan permanen. Karena pembayaran sudah dilakukan, refund dilakukan secara manual di luar sistem.'
            : 'Pesanan akan dibatalkan dan tidak dapat dikembalikan ke status sebelumnya.'
        }
        confirmLabel="Ya, Batalkan"
        cancelLabel="Tidak"
        tone="danger"
        loading={busy}
        onConfirm={confirmCancel}
        onCancel={() => setDialog(null)}
      >
        <label htmlFor="cancel-reason" className="mb-1.5 block text-sm font-medium">
          Alasan pembatalan <span className="font-normal text-neutral-500">(opsional)</span>
        </label>
        <textarea
          id="cancel-reason"
          rows={3}
          maxLength={200}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          placeholder="Contoh: stok habis"
          className="w-full resize-none rounded-xl border border-neutral-200 px-3 py-2 text-[0.9375rem] outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15"
        />
        <p className="mt-1 text-right text-xs text-neutral-500">{cancelReason.length}/200</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={Boolean(waDialog)}
        title="Kirim Pesan ke Pembeli?"
        message={waDialog?.message}
        confirmLabel="Buka WhatsApp"
        cancelLabel="Nanti"
        tone="success"
        onConfirm={() => {
          window.open(waDialog.url, '_blank', 'noopener,noreferrer')
          setWaDialog(null)
        }}
        onCancel={() => setWaDialog(null)}
      />
      {previewOpen && hasProof && <ProofPreview src={order.payment_proof_url} onClose={() => setPreviewOpen(false)} />}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}

// key = kode pesanan, agar berpindah antar detail (mis. dari lonceng) memuat ulang dari awal
export default function OrderDetail() {
  const { code } = useParams()
  return <OrderDetailContent key={code} code={code} />
}

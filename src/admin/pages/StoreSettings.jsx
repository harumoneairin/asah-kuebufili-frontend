import { Download, Info, Loader2, QrCode } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PageHeader from '../components/PageHeader';
import AccountSecuritySection from '../components/AccountSecuritySection';
import Card from '../ui/Card';
import ConfirmDialog from '../ui/ConfirmDialog';
import { Field, TextArea, TextInput } from '../ui/Field';
import Toast from '../ui/Toast';
import ToggleSwitch from '../ui/ToggleSwitch';
import { getErrorMessage } from '../services/api';
import { getStoreSettings, updateStoreSettings, uploadQris } from '../services/storeService';
import { cleanWhatsapp, formatWhatsappDisplay, isValidWhatsapp } from '../utils/phone';
import { validateImageFile } from '../utils/validation';

// Ubah respons API (payment_info boleh null) menjadi nilai form
function toForm(settings) {
  const pay = settings.payment_info ?? {}
  return {
    is_open: Boolean(settings.is_open),
    closed_message: settings.closed_message ?? '',
    bank_name: pay.bank_name ?? '',
    account_number: pay.account_number ?? '',
    account_name: pay.account_name ?? '',
    pickup_note: settings.pickup_note ?? '',
    seller_whatsapp: formatWhatsappDisplay(settings.seller_whatsapp),
  }
}

function validate(form) {
  const errors = {}
  if (!form.seller_whatsapp.trim()) {
    errors.seller_whatsapp = 'Nomor WhatsApp wajib diisi.'
  } else if (!isValidWhatsapp(form.seller_whatsapp)) {
    errors.seller_whatsapp = 'Nomor tidak valid. Contoh: 0812-3456-7890.'
  }
  if (form.account_number && !/^\d+$/.test(form.account_number.replace(/\s/g, ''))) {
    errors.account_number = 'Nomor rekening hanya boleh berisi angka.'
  }
  return errors
}

export default function StoreSettings() {
  const [initial, setInitial] = useState(null)
  const [form, setForm] = useState(null)
  const [qrisUrl, setQrisUrl] = useState(null) // QRIS yang tersimpan di server
  const [qrisNew, setQrisNew] = useState(null) // { file, preview } QRIS baru, belum disimpan
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [pendingOpen, setPendingOpen] = useState(null) // null | true | false: pilihan toggle yang menunggu konfirmasi
  const [toggling, setToggling] = useState(false)
  const fileInputRef = useRef(null)

  const applySettings = useCallback((settings) => {
    const next = toForm(settings)
    setInitial(next)
    setForm(next)
    setQrisUrl(settings.payment_info?.qris_image_url ?? null)
  }, [])

  const [reloadKey, setReloadKey] = useState(0)

  // Muat pengaturan toko (dan muat ulang saat "Coba lagi" ditekan)
  useEffect(() => {
    let active = true
    getStoreSettings()
      .then((settings) => {
        if (active) applySettings(settings)
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err, 'Gagal memuat pengaturan toko.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [applySettings, reloadKey])

  const retry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  // Ganti/hapus QRIS baru sambil melepas object URL lama
  const replaceQrisNew = (next) => {
    setQrisNew((prev) => {
      if (prev) URL.revokeObjectURL(prev.preview)
      return next
    })
  }

  const dirty = useMemo(
    () => Boolean(qrisNew) || (form && initial && JSON.stringify(form) !== JSON.stringify(initial)),
    [form, initial, qrisNew],
  )

  const setField = (name) => (value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }
  const onInput = (name) => (e) => setField(name)(e.target.value)

  const handleQrisPick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // agar file yang sama bisa dipilih ulang
    if (!file) return
    const problem = validateImageFile(file)
    if (problem) {
      setToast({ type: 'error', message: problem })
      return
    }
    replaceQrisNew({ file, preview: URL.createObjectURL(file) })
  }

  // Kirim hanya field yang berubah (PATCH boleh sebagian)
  const buildPatch = () => {
    const patch = {}
    if (form.is_open !== initial.is_open) patch.is_open = form.is_open
    if (form.closed_message !== initial.closed_message) patch.closed_message = form.closed_message.trim()
    if (form.pickup_note !== initial.pickup_note) patch.pickup_note = form.pickup_note.trim()
    if (form.seller_whatsapp !== initial.seller_whatsapp) {
      patch.seller_whatsapp = cleanWhatsapp(form.seller_whatsapp)
    }
    // Info pembayaran dikirim sebagai field datar (sesuai BE). Kosong ('') = dihapus, BE menyimpannya sebagai null
    if (form.bank_name !== initial.bank_name) patch.bank_name = form.bank_name.trim()
    if (form.account_number !== initial.account_number) patch.account_number = form.account_number.replace(/\s/g, '')
    if (form.account_name !== initial.account_name) patch.account_name = form.account_name.trim()
    return patch
  }

  // Ubah status buka/tutup setelah dikonfirmasi: langsung disimpan (hanya field is_open)
  const confirmToggle = async () => {
    setToggling(true)
    try {
      await updateStoreSettings({ is_open: pendingOpen })
      setForm((prev) => ({ ...prev, is_open: pendingOpen }))
      setInitial((prev) => ({ ...prev, is_open: pendingOpen }))
      setToast({ type: 'success', message: pendingOpen ? 'Toko sekarang buka.' : 'Toko sekarang tutup.' })
      setPendingOpen(null)
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Gagal mengubah status toko.') })
      setPendingOpen(null)
    } finally {
      setToggling(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      if (qrisNew) await uploadQris(qrisNew.file)
      const patch = buildPatch()
      if (Object.keys(patch).length > 0) await updateStoreSettings(patch)

      // Ambil ulang supaya tampilan sama persis dengan data di server
      applySettings(await getStoreSettings())
      replaceQrisNew(null)
      setToast({ type: 'success', message: 'Pengaturan toko berhasil disimpan.' })
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Gagal menyimpan pengaturan toko.') })
    } finally {
      setSaving(false)
    }
  }

  const header = <PageHeader title="Pengaturan Toko & Akun" subtitle="Kelola informasi operasional toko dan keamanan akun admin" />

  if (loading) {
    return (
      <>
        {header}
        <div className="flex items-center gap-3 py-20 text-neutral-500" role="status">
          <Loader2 className="h-5 w-5 animate-spin" /> Memuat pengaturan toko...
        </div>
      </>
    )
  }

  if (loadError) {
    return (
      <>
        {header}
        <Card>
          <p className="mb-4 text-red-600" role="alert">
            {loadError}
          </p>
          <button
            type="button"
            onClick={retry}
            className="rounded-xl bg-brand-100 px-5 py-2.5 font-semibold text-brand-700 hover:bg-brand-100/70"
          >
            Coba lagi
          </button>
        </Card>
      </>
    )
  }

  const qrisSrc = qrisNew?.preview || qrisUrl
  const noPayment = !qrisSrc && !form.bank_name.trim() && !form.account_number.trim() && !form.account_name.trim()

  return (
    <>
      {header}

      <section aria-labelledby="store-section-heading">
        <h2 id="store-section-heading" className="mb-3 text-xl font-bold sm:mb-4 sm:text-2xl">
          Pengaturan Toko
        </h2>

        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4 lg:gap-5">
        {/* Status toko */}
        <Card>
          <div className="mb-3 flex items-center justify-between sm:mb-4">
            <h2 className="text-xl font-semibold">Status Toko</h2>
            <div className="flex items-center gap-3">
              <label htmlFor="is_open" className="text-base font-medium sm:text-lg">
                {form.is_open ? 'Buka' : 'Tutup'}
              </label>
              <ToggleSwitch
                id="is_open"
                checked={form.is_open}
                onChange={setPendingOpen}
                label="Status toko"
              />
            </div>
          </div>
          <Field label="Pesan Saat Toko Tutup" htmlFor="closed_message">
            <TextArea
              id="closed_message"
              rows={2}
              maxLength={500}
              value={form.closed_message}
              onChange={onInput('closed_message')}
              placeholder="Contoh: Toko sedang tutup. Silakan pesan kembali di jam operasional kami."
            />
            {!form.is_open && (
              <p className="mt-2 text-sm text-neutral-600">
                Toko tutup: pesan ini tampil di katalog dan pesanan baru tidak bisa dibuat.
              </p>
            )}
          </Field>
        </Card>

        {/* Informasi pembayaran */}
        <Card title="Informasi Pembayaran">
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8">
            <div className="flex flex-col items-center gap-4">
              <div className="flex aspect-square w-full max-w-[13.75rem] items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-white">
                {qrisSrc ? (
                  <img src={qrisSrc} alt="QRIS pembayaran" className="h-full w-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center gap-2 px-4 text-center text-sm text-neutral-500">
                    <QrCode className="h-10 w-10" />
                    QRIS belum diunggah
                  </div>
                )}
              </div>
              {qrisNew && (
                <p className="max-w-[13.75rem] truncate text-sm text-neutral-600">
                  Baru: {qrisNew.file.name} (belum disimpan)
                </p>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleQrisPick}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full max-w-[13.75rem] items-center justify-center gap-2 rounded-xl border border-brand-700 bg-transparent px-5 py-3 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                <Download className="h-4 w-4" />
                {qrisSrc ? 'Ganti QRIS' : 'Unggah QRIS'}
              </button>
              <p className="max-w-[13.75rem] text-center text-xs text-neutral-500">JPG, PNG, atau WEBP. Maks. 5 MB.</p>
            </div>

            <div className="flex flex-col gap-4 lg:gap-5">
              <Field label="Nama Bank" htmlFor="bank_name">
                <TextInput id="bank_name" value={form.bank_name} onChange={onInput('bank_name')} placeholder="Masukkan nama bank" />
              </Field>
              <Field label="Nomor Rekening" htmlFor="account_number" error={errors.account_number}>
                <TextInput
                  id="account_number"
                  inputMode="numeric"
                  value={form.account_number}
                  onChange={onInput('account_number')}
                  invalid={Boolean(errors.account_number)}
                  placeholder="Masukkan nomor rekening"
                />
              </Field>
              <Field label="Nama Pemilik Rekening" htmlFor="account_name">
                <TextInput
                  id="account_name"
                  value={form.account_name}
                  onChange={onInput('account_name')}
                  placeholder="Masukkan nama pemilik rekening"
                />
              </Field>
              <p className="flex items-center gap-2 text-sm text-neutral-600">
                <Info className="h-4 w-4 shrink-0" />
                Informasi rekening/QRIS akan ditampilkan pada nota.
              </p>
              {noPayment && (
                <p className="text-sm text-neutral-600">
                  Belum diisi, jadi nota menampilkan teks &ldquo;Rekening/QRIS menyusul&rdquo;.
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Pickup note + WhatsApp */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card title="Catatan Pengambilan (Pickup Note)">
            <TextArea
              id="pickup_note"
              aria-label="Catatan pengambilan"
              rows={3}
              maxLength={1000}
              value={form.pickup_note}
              onChange={onInput('pickup_note')}
              placeholder="Contoh: Pesanan dapat diambil di toko kami. Jika menggunakan kurir, pembeli memesan sendiri dan kurir mengambil di lokasi toko."
            />
          </Card>

          <Card title="WhatsApp Penjual">
            <Field label="" htmlFor="seller_whatsapp" error={errors.seller_whatsapp}>
              <TextInput
                id="seller_whatsapp"
                type="tel"
                aria-label="Nomor WhatsApp penjual"
                inputMode="tel"
                value={form.seller_whatsapp}
                onChange={onInput('seller_whatsapp')}
                invalid={Boolean(errors.seller_whatsapp)}
                placeholder="Masukkan nomor WhatsApp penjual"
              />
            </Field>
            <p className="mt-3 text-sm text-neutral-600">Nomor ini digunakan pelanggan untuk menghubungi penjual.</p>
          </Card>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !dirty}
            className="flex items-center gap-2 rounded-xl bg-[#EFC356] px-6 py-3 text-base font-semibold text-black shadow-sm transition-colors hover:bg-[#EFC356]/70 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
        </form>
      </section>

      <AccountSecuritySection onToast={setToast} />

      <ConfirmDialog
        open={pendingOpen !== null}
        tone={pendingOpen ? 'success' : 'danger'}
        title={pendingOpen ? 'Buka Toko?' : 'Tutup Toko?'}
        message={
          pendingOpen
            ? 'Toko akan ditandai Buka dan pembeli dapat kembali membuat pesanan baru.'
            : 'Toko akan ditandai Tutup. Katalog menampilkan pesan toko tutup dan pesanan baru tidak dapat dibuat.'
        }
        confirmLabel={pendingOpen ? 'Buka Toko' : 'Tutup Toko'}
        loading={toggling}
        onConfirm={confirmToggle}
        onCancel={() => setPendingOpen(null)}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}

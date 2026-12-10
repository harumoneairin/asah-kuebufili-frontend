import { Download, Image as ImageIcon, Loader2, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../admin/components/admin/PageHeader'
import Button from '../../admin/components/ui/Button'
import Card from '../../admin/components/ui/Card'
import { Field, TextArea, TextInput } from '../../admin/components/ui/Field'
import Toast from '../../admin/components/ui/Toast'
import { getErrorMessage } from '../../services/api'
import { createProduct, getAdminProducts, updateProduct } from '../../services/productService'
import { validateImageFile } from '../../utils/validation'

// Kolom varian: Rasa | Isi per Kotak | Harga per Kotak | tombol hapus
const ROW_COLS = 'grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1.15fr)_1.75rem] gap-1.5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.2fr)_2.5rem] sm:gap-3'

let rowKey = 0
const emptyRow = () => ({ key: ++rowKey, flavor: '', pcs_per_box: '', price: '' })
const rowFromVariant = (v) => ({ key: ++rowKey, id: v.id, flavor: v.flavor, pcs_per_box: String(v.pcs_per_box), price: String(v.price) })

const digitsOnly = (value) => value.replace(/\D/g, '')

// Validasi sesuai kontrak bagian 5 + skenario uji Project Plan (nama kosong, harga kosong/negatif, foto bukan gambar)
function validate(form, rows) {
  const errors = { rows: {} }
  const name = form.name.trim()
  if (!name) errors.name = 'Nama produk wajib diisi.'
  else if (name.length > 100) errors.name = 'Nama produk maksimal 100 karakter.'

  const seen = new Map()
  rows.forEach((row) => {
    const e = {}
    const flavor = row.flavor.trim()
    if (!flavor) e.flavor = 'Rasa wajib diisi.'
    else if (flavor.length > 50) e.flavor = 'Rasa maksimal 50 karakter.'

    if (!/^\d+$/.test(row.pcs_per_box) || Number(row.pcs_per_box) < 1) e.pcs_per_box = 'Isi per kotak minimal 1.'
    if (!/^\d+$/.test(row.price) || Number(row.price) <= 0) e.price = 'Harga harus lebih dari 0.'

    if (!e.flavor && !e.pcs_per_box) {
      const combo = `${flavor.toLowerCase()}|${Number(row.pcs_per_box)}`
      if (seen.has(combo)) {
        e.combo = 'Kombinasi rasa dan isi per kotak ini sudah ada.'
        errors.rows[seen.get(combo)] = { ...errors.rows[seen.get(combo)], combo: 'Kombinasi rasa dan isi per kotak ini sudah ada.' }
      } else {
        seen.set(combo, row.key)
      }
    }
    if (Object.keys(e).length) errors.rows[row.key] = { ...errors.rows[row.key], ...e }
  })

  errors.hasError = Boolean(errors.name) || Object.keys(errors.rows).length > 0
  return errors
}

export default function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({ name: '', description: '' })
  const [isAvailable, setIsAvailable] = useState(true)
  const [rows, setRows] = useState(() => [emptyRow()])
  const [imageUrl, setImageUrl] = useState(null) // foto yang tersimpan di server
  const [imageNew, setImageNew] = useState(null) // { file, preview } foto baru
  const [errors, setErrors] = useState({ rows: {} })
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  // Mode edit: kontrak belum punya GET /admin/products/:id, jadi ambil dari daftar lalu cari id-nya
  useEffect(() => {
    if (!isEdit) return undefined
    let active = true
    getAdminProducts()
      .then((list) => {
        if (!active) return
        const product = list.find((p) => String(p.id) === String(id))
        if (!product) {
          setLoadError('Produk tidak ditemukan.')
          return
        }
        setForm({ name: product.name, description: product.description ?? '' })
        setIsAvailable(product.is_available)
        setImageUrl(product.image_url)
        setRows(product.variants?.length ? product.variants.map(rowFromVariant) : [emptyRow()])
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err, 'Gagal memuat produk.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, isEdit])

  // Lepas object URL foto baru saat halaman ditutup
  const previewRef = useRef(null)
  useEffect(() => {
    previewRef.current = imageNew?.preview ?? null
  }, [imageNew])
  useEffect(() => () => previewRef.current && URL.revokeObjectURL(previewRef.current), [])

  const setField = (name) => (e) => {
    setForm((prev) => ({ ...prev, [name]: e.target.value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const setRowField = (key, field, value) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)))
    setErrors((prev) => ({ ...prev, rows: { ...prev.rows, [key]: undefined } }))
  }

  const addRow = () => setRows((prev) => [...prev, emptyRow()])
  const removeRow = (key) => setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== key) : prev))

  const handleImagePick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImageFile(file)
    if (problem) {
      setToast({ type: 'error', message: problem })
      return
    }
    setImageNew((prev) => {
      if (prev) URL.revokeObjectURL(prev.preview)
      return { file, preview: URL.createObjectURL(file) }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form, rows)
    setErrors(found)
    if (found.hasError) {
      setToast({ type: 'error', message: 'Periksa kembali isian yang ditandai merah.' })
      return
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      is_available: isAvailable,
      variants: rows.map((r) => ({
        ...(r.id ? { id: r.id } : {}),
        flavor: r.flavor.trim(),
        pcs_per_box: Number(r.pcs_per_box),
        price: Number(r.price),
      })),
      image: imageNew?.file ?? null,
    }

    setSaving(true)
    try {
      if (isEdit) await updateProduct(id, payload)
      else await createProduct(payload)
      navigate('/admin/products', {
        state: { toast: { type: 'success', message: isEdit ? 'Produk berhasil diperbarui.' : 'Produk berhasil ditambahkan.' } },
      })
    } catch (err) {
      setToast({ type: 'error', message: getErrorMessage(err, 'Gagal menyimpan produk.') })
      setSaving(false)
    }
  }

  const header = <PageHeader title="Detail Produk" subtitle="Lengkapi informasi produk dan variannya" backTo="/admin/products" />

  if (loading) {
    return (
      <>
        {header}
        <div className="flex items-center gap-3 py-16 text-neutral-500" role="status">
          <Loader2 className="h-5 w-5 animate-spin" /> Memuat produk...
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
          <Button as={Link} to="/admin/products" variant="soft">
            Kembali ke daftar produk
          </Button>
        </Card>
      </>
    )
  }

  const imageSrc = imageNew?.preview || imageUrl

  return (
    <>
      {header}

      <form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4 lg:gap-5">
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-5">
          {/* Informasi produk */}
          <Card title="Informasi Produk">
            <div className="flex flex-col gap-4">
              <Field label="Nama Produk" htmlFor="name" error={errors.name}>
                <TextInput id="name" maxLength={100} value={form.name} onChange={setField('name')} invalid={Boolean(errors.name)} placeholder="Contoh: Bolen" />
              </Field>
              <Field label="Deskripsi" htmlFor="description">
                <TextArea id="description" rows={3} maxLength={1000} value={form.description} onChange={setField('description')} placeholder="Tuliskan deskripsi produk (opsional)" />
              </Field>

              <div>
                <p className="mb-1.5 text-base font-medium sm:text-[1.0625rem]">Foto Produk</p>
                <div className="flex flex-row items-stretch gap-3 sm:gap-4">
                  <div className="flex h-[7.5rem] w-[7.5rem] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 sm:h-[9.375rem] sm:w-[9.375rem] xl:h-[10.625rem] xl:w-[10.625rem]">
                    {imageSrc ? (
                      <img src={imageSrc} alt="Foto produk" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="h-10 w-10 text-neutral-500" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                    <p className="font-semibold">Upload foto produk</p>
                    <p className="text-sm text-neutral-600">JPG, PNG, WEBP (Maks. 5 MB)</p>
                    {imageNew && <p className="mt-1 break-all text-xs text-neutral-500 line-clamp-2" title={imageNew.file.name}>Baru: {imageNew.file.name}</p>}
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImagePick} />
                    <div className="flex justify-start pt-2">
                      <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                        <Download className="h-4 w-4" aria-hidden="true" />
                        {imageSrc ? 'Ganti Foto' : 'Upload Foto'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
          
          {/* Varian produk */}
          <Card title="Varian Produk">
            <p className="-mt-1 mb-4 text-neutral-600">Tambahkan minimal satu varian. Kombinasi rasa dan isi per kotak tidak boleh sama.</p>

            {/* Judul kolom (desktop) */}
            <div className={`${ROW_COLS} mb-2 items-center rounded-xl bg-sidebar px-2 py-2 text-center text-sm font-semibold leading-tight sm:px-3 sm:py-2.5 sm:text-[1rem]`}>
              <span>Rasa</span>
              <span>Isi per Kotak (pcs)</span>
              <span>Harga per Kotak (Rp)</span>
              <span />
            </div>

            <div className="flex flex-col gap-2">
              {rows.map((row, index) => {
                const e = errors.rows[row.key] ?? {}
                return (
                  <div key={row.key}>
                    <div className={ROW_COLS}>
                      <div>
                        <TextInput compact id={`flavor-${row.key}`} aria-label={`Rasa varian ${index + 1}`} maxLength={50} value={row.flavor} onChange={(ev) => setRowField(row.key, 'flavor', ev.target.value)} invalid={Boolean(e.flavor || e.combo)} placeholder="ex: Cokelat" />
                      </div>
                      <div>
                        <TextInput compact id={`pcs-${row.key}`} aria-label={`Isi per kotak varian ${index + 1}`} inputMode="numeric" value={row.pcs_per_box} onChange={(ev) => setRowField(row.key, 'pcs_per_box', digitsOnly(ev.target.value))} invalid={Boolean(e.pcs_per_box || e.combo)} placeholder="10" />
                      </div>
                      <div>
                        <TextInput compact id={`price-${row.key}`} aria-label={`Harga per kotak varian ${index + 1}`} inputMode="numeric" value={row.price} onChange={(ev) => setRowField(row.key, 'price', digitsOnly(ev.target.value))} invalid={Boolean(e.price)} placeholder="30000" />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRow(row.key)}
                        disabled={rows.length === 1}
                        aria-label={`Hapus varian ${index + 1}`}
                        title={rows.length === 1 ? 'Minimal satu varian' : 'Hapus varian'}
                        className="flex h-10 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent sm:w-10"
                      >
                        <Trash2 className="h-[1.125rem] w-[1.125rem]" />
                      </button>
                    </div>
                    {(e.flavor || e.pcs_per_box || e.price || e.combo) && (
                      <p className="mt-1.5 text-sm text-red-600" role="alert">
                        {e.combo || e.flavor || e.pcs_per_box || e.price}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>

            <Button variant="soft" size="sm" className="mt-4" onClick={addRow}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Varian
            </Button>
          </Card>
        </div>

        <div className="flex justify-end gap-2.5 sm:gap-3">
          <Button as={Link} to="/admin/products" variant="neutral">
            Batal
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}

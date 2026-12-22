import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../services/api'
import {
  changePassword,
  generateRecoveryCodes,
  getRecoveryCodesStatus,
} from '../services/authService'
import Button from '../ui/Button'
import Card from '../ui/Card'
import ConfirmDialog from '../ui/ConfirmDialog'
import { Field, TextInput } from '../ui/Field'
import { clearToken } from '../utils/auth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  disabled,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <Field label={label} htmlFor={id} error={error}>
      <div className="relative">
        <TextInput
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          invalid={Boolean(error)}
          disabled={disabled}
          className="pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`}
          className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-neutral-500 transition-colors hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </Field>
  )
}

function validatePasswordForm(form) {
  const errors = {}
  if (!form.currentPassword) {
    errors.currentPassword = 'Kata sandi saat ini wajib diisi.'
  }
  if (!form.newPassword) {
    errors.newPassword = 'Kata sandi baru wajib diisi.'
  } else if (form.newPassword.length < 8) {
    errors.newPassword = 'Kata sandi baru minimal 8 karakter.'
  } else if (form.newPassword.length > 72) {
    errors.newPassword = 'Kata sandi baru maksimal 72 karakter.'
  } else if (form.currentPassword && form.newPassword === form.currentPassword) {
    errors.newPassword = 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.'
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Konfirmasi kata sandi baru wajib diisi.'
  } else if (form.confirmPassword !== form.newPassword) {
    errors.confirmPassword = 'Konfirmasi kata sandi belum cocok.'
  }
  return errors
}

function validateRecoveryForm(currentPassword, email) {
  const errors = {}
  if (!currentPassword) {
    errors.currentPassword = 'Kata sandi saat ini wajib diisi untuk membuat kode pemulihan.'
  }
  const trimmedEmail = email.trim()
  if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Format alamat email tidak valid.'
  }
  return errors
}

export default function AccountSecuritySection({ onToast }) {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false)

  // State form ubah kata sandi
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [pwErrors, setPwErrors] = useState({})
  const [changingPw, setChangingPw] = useState(false)

  // State status & pembuatan recovery codes
  const [codeStatus, setCodeStatus] = useState(null)
  const [statusLoading, setStatusLoading] = useState(true)
  const [statusError, setStatusError] = useState(null)
  const [statusReloadKey, setStatusReloadKey] = useState(0)

  const [rcPassword, setRcPassword] = useState('')
  const [rcEmail, setRcEmail] = useState('')
  const [rcErrors, setRcErrors] = useState({})
  const [generating, setGenerating] = useState(false)
  const [confirmRegenerateOpen, setConfirmRegenerateOpen] = useState(false)
  const [generatedResult, setGeneratedResult] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!hasOpenedOnce) return undefined
    let active = true
    getRecoveryCodesStatus()
      .then((data) => {
        if (!active) return
        setCodeStatus({
          remaining_codes: data?.remaining_codes ?? 0,
          total_codes: data?.total_codes ?? 8,
        })
        setStatusError(null)
      })
      .catch((err) => {
        if (!active) return
        setStatusError(getErrorMessage(err, 'Gagal memuat status kode pemulihan.'))
      })
      .finally(() => {
        if (active) setStatusLoading(false)
      })
    return () => {
      active = false
    }
  }, [hasOpenedOnce, statusReloadKey])

  const toggleExpanded = () => {
    setExpanded((prev) => {
      const next = !prev
      if (next && !hasOpenedOnce) {
        setHasOpenedOnce(true)
      }
      return next
    })
  }

  const retryLoadStatus = () => {
    setStatusLoading(true)
    setStatusError(null)
    setStatusReloadKey((prev) => prev + 1)
  }

  const setPwField = (field) => (e) => {
    const value = e.target.value
    setPwForm((prev) => ({ ...prev, [field]: value }))
    setPwErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (changingPw) return

    const foundErrors = validatePasswordForm(pwForm)
    setPwErrors(foundErrors)
    if (Object.keys(foundErrors).length > 0) return

    setChangingPw(true)
    try {
      await changePassword(pwForm.currentPassword, pwForm.newPassword)
      clearToken()
      navigate('/admin/login', {
        replace: true,
        state: {
          notice: 'Kata sandi berhasil diperbarui. Silakan masuk kembali dengan kata sandi baru.',
        },
      })
    } catch (err) {
      const msg = getErrorMessage(err, 'Gagal memperbarui kata sandi.')
      if (err.response?.status === 401 && msg === 'Kata sandi saat ini salah') {
        setPwErrors({ currentPassword: 'Kata sandi saat ini salah.' })
      }
      onToast?.({ type: 'error', message: msg })
      setChangingPw(false)
    }
  }

  const executeGenerateCodes = async () => {
    setGenerating(true)
    const requestedEmail = rcEmail.trim()
    try {
      const result = await generateRecoveryCodes(rcPassword, requestedEmail)
      const total = result.total_codes ?? 8
      setCodeStatus({
        remaining_codes: total,
        total_codes: total,
      })
      setGeneratedResult({
        codes: result.recovery_codes || [],
        totalCodes: total,
        emailSent: Boolean(result.email_sent),
        requestedEmail,
      })
      setRcPassword('')
      setCopied(false)
      setConfirmRegenerateOpen(false)
      onToast?.({
        type: requestedEmail && !result.email_sent ? 'error' : 'success',
        message:
          result.message ||
          'Kode pemulihan berhasil dibuat. Simpan kode ini karena hanya ditampilkan satu kali.',
      })
    } catch (err) {
      setConfirmRegenerateOpen(false)
      const msg = getErrorMessage(err, 'Gagal membuat kode pemulihan.')
      if (err.response?.status === 401 && msg === 'Kata sandi saat ini salah') {
        setRcErrors({ currentPassword: 'Kata sandi saat ini salah.' })
      }
      onToast?.({ type: 'error', message: msg })
    } finally {
      setGenerating(false)
    }
  }

  const handleRecoverySubmit = (e) => {
    e.preventDefault()
    if (generating) return

    const foundErrors = validateRecoveryForm(rcPassword, rcEmail)
    setRcErrors(foundErrors)
    if (Object.keys(foundErrors).length > 0) return

    if ((codeStatus?.remaining_codes ?? 0) > 0) {
      setConfirmRegenerateOpen(true)
      return
    }
    executeGenerateCodes()
  }

  const handleCopyCodes = async () => {
    if (!generatedResult?.codes?.length) return
    const text = generatedResult.codes.join('\n')
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const temp = document.createElement('textarea')
        temp.value = text
        temp.setAttribute('readonly', '')
        temp.style.position = 'absolute'
        temp.style.left = '-9999px'
        document.body.appendChild(temp)
        temp.select()
        document.execCommand('copy')
        document.body.removeChild(temp)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
      onToast?.({ type: 'success', message: 'Kode pemulihan berhasil disalin ke papan klip.' })
    } catch {
      onToast?.({ type: 'error', message: 'Gagal menyalin otomatis. Silakan salin manual atau unduh file.' })
    }
  }

  const handleDownloadCodes = () => {
    if (!generatedResult?.codes?.length) return
    const timestamp = new Date().toLocaleString('id-ID')
    const lines = [
      'KUE BU FILI - KODE PEMULIHAN ADMIN (RECOVERY CODES)',
      `Dibuat pada: ${timestamp}`,
      '',
      'Simpan daftar ini di tempat yang aman.',
      'Setiap kode hanya berlaku untuk satu kali reset kata sandi.',
      '',
      ...generatedResult.codes.map((code, idx) => `${idx + 1}. ${code}`),
      '',
    ]
    const blob = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'kuebufili-recovery-codes.txt'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const remaining = codeStatus?.remaining_codes ?? 0
  const total = codeStatus?.total_codes ?? 8
  const isLowCodes = remaining <= 2

  return (
    <section aria-labelledby="account-settings-heading" className="mt-6 lg:mt-8">
      <button
        type="button"
        onClick={toggleExpanded}
        aria-expanded={expanded}
        aria-controls="account-settings-panel"
        className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white p-4 text-left shadow-[0_2px_16px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.09)] sm:p-6"
      >
        <span className="flex min-w-0 items-start gap-3.5 sm:items-center sm:gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 sm:h-12 sm:w-12">
            <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span id="account-settings-heading" className="block text-xl font-bold text-neutral-900 sm:text-2xl">
              Pengaturan Akun Admin
            </span>
            <span className="mt-0.5 block text-sm text-neutral-600 sm:text-base">
              Kelola kata sandi dan kode pemulihan jika lupa kata sandi.
            </span>
          </span>
        </span>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 sm:h-10 sm:w-10">
          <ChevronDown
            aria-hidden="true"
            className={`h-5 w-5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {expanded && (
        <div
          id="account-settings-panel"
          className="mt-4 grid items-start gap-4 lg:mt-5 lg:grid-cols-2 lg:gap-5"
        >
          {/* Kartu 1: Ubah Kata Sandi */}
          <Card title="Ubah Kata Sandi">
            <p className="mb-4 text-sm text-neutral-600">
              Setelah kata sandi baru disimpan, sesi aktif saat ini akan berakhir otomatis dan Anda perlu masuk kembali.
            </p>

            <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-col gap-4">
              <PasswordField
                id="current_password"
                label="Kata Sandi Saat Ini"
                value={pwForm.currentPassword}
                onChange={setPwField('currentPassword')}
                placeholder="Masukkan kata sandi saat ini"
                autoComplete="current-password"
                error={pwErrors.currentPassword}
                disabled={changingPw}
              />

              <PasswordField
                id="new_password"
                label="Kata Sandi Baru"
                value={pwForm.newPassword}
                onChange={setPwField('newPassword')}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                error={pwErrors.newPassword}
                disabled={changingPw}
              />

              <PasswordField
                id="confirm_new_password"
                label="Konfirmasi Kata Sandi Baru"
                value={pwForm.confirmPassword}
                onChange={setPwField('confirmPassword')}
                placeholder="Ketik ulang kata sandi baru"
                autoComplete="new-password"
                error={pwErrors.confirmPassword}
                disabled={changingPw}
              />

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={changingPw}
                  className="w-full cursor-pointer sm:w-auto"
                >
                  {changingPw && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {changingPw ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
                </Button>
              </div>
            </form>
          </Card>

          {/* Kartu 2: Kode Pemulihan (Recovery Codes) */}
          <Card title="Kode Pemulihan (Recovery Codes)">
            <p className="mb-4 text-sm text-neutral-600">
              Gunakan kode pemulihan untuk mereset kata sandi di halaman login apabila lupa. Setiap kode hanya dapat dipakai satu kali.
            </p>

            {/* Status kode pemulihan: loading / error / aktif */}
            {statusLoading ? (
              <div
                role="status"
                className="mb-4 flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600"
              >
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                <span>Memeriksa status kode pemulihan...</span>
              </div>
            ) : statusError ? (
              <div
                role="alert"
                className="mb-4 flex flex-col gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{statusError}</span>
                <button
                  type="button"
                  onClick={retryLoadStatus}
                  className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-xs hover:bg-red-100 sm:self-auto"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Coba lagi
                </button>
              </div>
            ) : (
              <div
                className={`mb-4 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                  isLowCodes
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-brand-100 bg-brand-50 text-neutral-800'
                }`}
              >
                {isLowCodes ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                )}
                <div>
                  <p className="font-semibold">
                    {remaining === 0
                      ? `Belum ada kode pemulihan aktif (0 dari ${total})`
                      : `Tersisa ${remaining} dari ${total} kode pemulihan aktif`}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed opacity-90 sm:text-sm">
                    {remaining === 0
                      ? 'Buat 8 kode baru sekarang agar akun tetap dapat dipulihkan saat lupa kata sandi.'
                      : isLowCodes
                        ? 'Sisa kode sudah sedikit. Sebaiknya buat ulang 8 kode baru.'
                        : 'Membuat ulang kode akan menonaktifkan seluruh sisa kode pemulihan lama.'}
                  </p>
                </div>
              </div>
            )}

            {/* Panel hasil generate kode (hanya muncul sekali setelah dibuat) */}
            {generatedResult && (
              <div
                role="region"
                aria-label="Daftar kode pemulihan baru"
                className="mb-5 rounded-xl border border-amber-300 bg-amber-50/70 p-4"
              >
                <div className="mb-2 flex items-start gap-2 text-amber-950">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
                  <div className="text-sm">
                    <p className="font-semibold">Simpan ke-{generatedResult.codes.length} kode ini sekarang</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-amber-900 sm:text-sm">
                      Kode asli hanya ditampilkan satu kali ini dan tidak dapat dilihat lagi setelah ditutup.
                    </p>
                  </div>
                </div>

                {generatedResult.requestedEmail && (
                  <p
                    className={`mb-3 flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium sm:text-sm ${
                      generatedResult.emailSent
                        ? 'bg-green-100 text-green-900'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {generatedResult.emailSent
                      ? `Salinan kode telah dikirim ke ${generatedResult.requestedEmail}.`
                      : `Gagal mengirim ke ${generatedResult.requestedEmail}. Pastikan Anda menyalin atau mengunduh kode di bawah ini.`}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {generatedResult.codes.map((code) => (
                    <div
                      key={code}
                      className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-center font-mono text-sm font-bold tracking-wider text-neutral-900 select-all sm:text-base"
                    >
                      {code}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="dark"
                    size="sm"
                    onClick={handleCopyCodes}
                    className="flex-1 cursor-pointer sm:flex-none"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    {copied ? 'Tersalin' : 'Salin Semua'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadCodes}
                    className="flex-1 cursor-pointer bg-white sm:flex-none"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Unduh .txt
                  </Button>

                  <button
                    type="button"
                    onClick={() => setGeneratedResult(null)}
                    className="w-full cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-neutral-600 transition-colors hover:bg-amber-100/70 hover:text-neutral-900 sm:ml-auto sm:w-auto sm:text-sm"
                  >
                    Saya sudah menyimpannya
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleRecoverySubmit} noValidate className="flex flex-col gap-4">
              <PasswordField
                id="rc_current_password"
                label="Konfirmasi Kata Sandi Saat Ini"
                value={rcPassword}
                onChange={(e) => {
                  setRcPassword(e.target.value)
                  setRcErrors((prev) => ({ ...prev, currentPassword: undefined }))
                }}
                placeholder="Masukkan kata sandi saat ini"
                autoComplete="current-password"
                error={rcErrors.currentPassword}
                disabled={generating}
              />

              <Field
                label="Kirim Salinan ke Email (Opsional)"
                htmlFor="rc_email"
                error={rcErrors.email}
              >
                <TextInput
                  id="rc_email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={rcEmail}
                  onChange={(e) => {
                    setRcEmail(e.target.value)
                    setRcErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  invalid={Boolean(rcErrors.email)}
                  disabled={generating}
                  placeholder="Contoh: pemilik@email.com"
                />
                <p className="mt-1.5 text-xs text-neutral-500 sm:text-sm">
                  Kosongkan jika hanya ingin menyalin atau mengunduh kode langsung dari layar.
                </p>
              </Field>

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="soft"
                  disabled={generating}
                  className="w-full cursor-pointer sm:w-auto"
                >
                  {generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  )}
                  {generating
                    ? 'Membuat Kode...'
                    : remaining > 0
                      ? 'Buat Ulang 8 Kode Pemulihan'
                      : 'Buat 8 Kode Pemulihan'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={confirmRegenerateOpen}
        tone="danger"
        title="Buat Ulang Kode Pemulihan?"
        message={`Masih ada ${remaining} kode pemulihan aktif. Jika dilanjutkan, seluruh kode lama akan hangus dan diganti dengan 8 kode baru.`}
        confirmLabel="Buat Ulang"
        loading={generating}
        onConfirm={executeGenerateCodes}
        onCancel={() => setConfirmRegenerateOpen(false)}
      />
    </section>
  )
}

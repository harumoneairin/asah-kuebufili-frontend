import { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  User,
} from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../services/api'
import { login, resetPassword } from '../services/authService'
import { getToken, setToken } from '../utils/auth'

function OrnamentPanel() {
  return (
    <div aria-hidden="true" className="relative hidden overflow-hidden bg-white lg:block">
      <div className="absolute right-0 top-0 h-44 w-44 rounded-bl-full bg-brand-100" />
      <div className="absolute left-8 top-12 flex h-64 w-64 items-center justify-center rounded-full bg-brand-600" />
      <div className="absolute left-[16.5rem] top-28 flex h-44 w-44 items-center justify-center rounded-full bg-brand-800" />
      <div className="absolute left-[19.5rem] top-[19rem] h-28 w-28 rounded-full border-[14px] border-brand-600/80" />
      <div className="absolute inset-x-0 bottom-0 p-10 xl:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-600">Home Bakery</p>
        <p className="mt-2 text-4xl font-bold leading-tight text-neutral-900 xl:text-5xl">Kue Bu Fili</p>
        <p className="mt-3 max-w-xs text-base text-neutral-500">
          Sajian lezat untuk menemani setiap momen spesial.
        </p>
      </div>
    </div>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState('login') // 'login' | 'reset'
  const [notice, setNotice] = useState(() => location.state?.notice || '')

  // State login
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // State reset kata sandi
  const [resetUsername, setResetUsername] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (getToken()) return <Navigate to="/admin" replace />

  const openResetMode = () => {
    setError('')
    setNotice('')
    setResetUsername((prev) => prev || username.trim())
    setRecoveryCode('')
    setNewPassword('')
    setConfirmPassword('')
    setMode('reset')
  }

  const backToLogin = () => {
    setError('')
    setMode('login')
  }

  async function handleLoginSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!username.trim() || !password) {
      setError('Username atau kata sandi salah')
      return
    }
    setError('')
    setNotice('')
    setSubmitting(true)
    try {
      const { token } = await login(username.trim(), password)
      setToken(token)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Username atau kata sandi salah'))
      setSubmitting(false)
    }
  }

  async function handleResetSubmit(e) {
    e.preventDefault()
    if (submitting) return

    const trimmedUser = resetUsername.trim()
    const normalizedCode = recoveryCode.replace(/[\s-]+/g, '').toUpperCase()

    if (!trimmedUser) {
      setError('Username admin wajib diisi.')
      return
    }
    if (normalizedCode.length !== 8) {
      setError('Kode pemulihan harus terdiri dari 8 karakter (contoh: K7M9-P4W2).')
      return
    }
    if (!newPassword || newPassword.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.')
      return
    }
    if (newPassword.length > 72) {
      setError('Kata sandi baru maksimal 72 karakter.')
      return
    }
    if (confirmPassword !== newPassword) {
      setError('Konfirmasi kata sandi baru belum cocok.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const result = await resetPassword(trimmedUser, recoveryCode.trim(), newPassword)
      const remaining = result.remaining_codes ?? 0
      const total = result.total_codes ?? 8
      const codeInfo =
        remaining <= 2
          ? `Sisa kode pemulihan tinggal ${remaining} dari ${total}. Segera buat ulang di Pengaturan Toko setelah masuk.`
          : `Sisa kode pemulihan aktif: ${remaining} dari ${total}.`

      setUsername(trimmedUser)
      setPassword('')
      setResetUsername('')
      setRecoveryCode('')
      setNewPassword('')
      setConfirmPassword('')
      setMode('login')
      setNotice(`Kata sandi berhasil direset. Silakan masuk dengan kata sandi baru. (${codeInfo})`)
    } catch (err) {
      setError(getErrorMessage(err, 'Username atau recovery code tidak valid'))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 text-base outline-none transition-colors placeholder:text-sm placeholder:text-neutral-400 sm:placeholder:text-base focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 disabled:bg-neutral-50 sm:py-3.5 sm:pl-11 lg:bg-neutral-50 lg:focus:bg-white'

  return (
    <div className="admin-root min-h-dvh bg-white lg:flex lg:items-center lg:justify-center lg:p-8">
      <div className="mx-auto w-full lg:grid lg:min-h-[40rem] lg:max-w-[67.5rem] lg:grid-cols-2 lg:overflow-hidden lg:rounded-3xl lg:bg-white lg:shadow-[0_24px_70px_-20px_rgba(95,49,23,0.35)]">
        <OrnamentPanel />

        <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] gap-6 px-6 pb-6 pt-5 sm:mx-auto sm:flex sm:max-w-md sm:flex-col sm:px-0 sm:pb-8 sm:pt-10 lg:min-h-0 lg:max-w-none lg:px-14 lg:py-10 xl:px-16">
          {/* logo */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <img
              src="/logo.png"
              alt="Logo Kue Bu Fili"
              width="64"
              height="64"
              className="h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
            />
            <div className="leading-tight">
              <p className="text-base font-bold sm:text-lg">Kue Bu Fili</p>
              <p className="text-xs text-neutral-500 sm:text-sm">Home Bakery</p>
            </div>
          </div>

          <div className="flex flex-col justify-center sm:flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 sm:text-sm">
              Admin Panel
            </p>

            {mode === 'login' ? (
              <>
                <h1 className="mt-1.5 text-2xl font-bold sm:mt-2 sm:text-4xl">Selamat Datang!</h1>
                <p className="mt-1.5 text-sm text-neutral-500 sm:mt-2 sm:text-base">
                  Silakan masuk menggunakan akun admin untuk melanjutkan.
                </p>

                {notice && (
                  <div
                    role="status"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <span>{notice}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} noValidate className="mt-4 space-y-3.5 sm:mt-6 sm:space-y-5">
                  <div>
                    <label htmlFor="username" className="mb-1 block text-sm font-medium sm:mb-1.5 sm:text-base">
                      Username
                    </label>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4 sm:h-5 sm:w-5"
                      />
                      <input
                        id="username"
                        type="text"
                        autoComplete="username"
                        autoFocus
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={submitting}
                        placeholder="Masukkan username admin"
                        className={`${inputClass} pr-4`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2 sm:mb-1.5">
                      <label htmlFor="password" className="block text-sm font-medium sm:text-base">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={openResetMode}
                        disabled={submitting}
                        className="cursor-pointer rounded-lg px-1.5 py-0.5 text-xs font-semibold text-brand-700 transition-colors hover:text-brand-800 hover:underline disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4 sm:h-5 sm:w-5"
                      />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={submitting}
                        placeholder="Masukkan password"
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                        className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:text-brand-700 sm:right-2"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-[0.9375rem] font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70 sm:py-3.5 sm:text-base"
                  >
                    {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
                    {submitting ? 'Memproses...' : 'Masuk'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="mt-1.5 text-2xl font-bold sm:mt-2 sm:text-3xl">Reset Kata Sandi</h1>
                <p className="mt-1.5 text-sm text-neutral-500 sm:text-base">
                  Masukkan username admin dan salah satu kode pemulihan (format XXXX-XXXX) untuk mengatur kata sandi baru.
                </p>

                <form onSubmit={handleResetSubmit} noValidate className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-4">
                  <div>
                    <label htmlFor="reset_username" className="mb-1 block text-sm font-medium sm:mb-1.5 sm:text-base">
                      Username
                    </label>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4 sm:h-5 sm:w-5"
                      />
                      <input
                        id="reset_username"
                        type="text"
                        autoComplete="username"
                        autoFocus
                        value={resetUsername}
                        onChange={(e) => setResetUsername(e.target.value)}
                        disabled={submitting}
                        placeholder="Masukkan username admin"
                        className={`${inputClass} pr-4`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="recovery_code" className="mb-1 block text-sm font-medium sm:mb-1.5 sm:text-base">
                      Kode Pemulihan
                    </label>
                    <div className="relative">
                      <KeyRound
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4 sm:h-5 sm:w-5"
                      />
                      <input
                        id="recovery_code"
                        type="text"
                        autoComplete="one-time-code"
                        maxLength={16}
                        value={recoveryCode}
                        onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                        disabled={submitting}
                        placeholder="Contoh: K7M9-P4W2"
                        className={`${inputClass} pr-4 font-mono tracking-wider uppercase`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reset_new_password" className="mb-1 block text-sm font-medium sm:mb-1.5 sm:text-base">
                      Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4 sm:h-5 sm:w-5"
                      />
                      <input
                        id="reset_new_password"
                        type={showNewPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        disabled={submitting}
                        placeholder="Minimal 8 karakter"
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                        aria-label={showNewPassword ? 'Sembunyikan kata sandi baru' : 'Tampilkan kata sandi baru'}
                        className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:text-brand-700 sm:right-2"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reset_confirm_password" className="mb-1 block text-sm font-medium sm:mb-1.5 sm:text-base">
                      Konfirmasi Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 sm:left-4 sm:h-5 sm:w-5"
                      />
                      <input
                        id="reset_confirm_password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={submitting}
                        placeholder="Ketik ulang kata sandi baru"
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label={
                          showConfirmPassword
                            ? 'Sembunyikan konfirmasi kata sandi'
                            : 'Tampilkan konfirmasi kata sandi'
                        }
                        className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:text-brand-700 sm:right-2"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                      {error}
                    </p>
                  )}

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-[0.9375rem] font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70 sm:py-3.5 sm:text-base"
                    >
                      {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
                      {submitting ? 'Memproses...' : 'Simpan Kata Sandi Baru'}
                    </button>

                    <button
                      type="button"
                      onClick={backToLogin}
                      disabled={submitting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 sm:py-3 sm:text-base"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Kembali ke halaman masuk
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>

          <p className="text-center text-xs text-neutral-400 sm:text-sm">
            Halaman ini hanya dapat diakses oleh admin Kue Bu Fili.
          </p>
        </div>
      </div>
    </div>
  )
}

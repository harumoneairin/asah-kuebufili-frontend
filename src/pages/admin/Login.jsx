import { useState } from 'react'
import { ChefHat, Eye, EyeOff, Loader2, Lock, User } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../../services/api'
import { login } from '../../services/authService'
import { getToken, setToken } from '../../utils/auth'

function OrnamentPanel() {
  return (
    <div aria-hidden="true" className="relative hidden overflow-hidden bg-white lg:block">
      <div className="absolute right-0 top-0 h-44 w-44 rounded-bl-full bg-brand-100" />
      <div className="absolute left-8 top-12 flex h-64 w-64 items-center justify-center rounded-full bg-brand-600"/>
      <div className="absolute left-[16.5rem] top-28 flex h-44 w-44 items-center justify-center rounded-full bg-brand-800"/>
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
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (getToken()) return <Navigate to="/admin" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!username.trim() || !password) {
      setError('Username atau kata sandi salah')
      return
    }
    setError('')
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

  const inputClass =
    'w-full rounded-xl border border-neutral-200 bg-white py-3 pl-11 text-base outline-none transition-colors placeholder:text-neutral-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 disabled:bg-neutral-50 sm:py-3.5 lg:bg-neutral-50 lg:focus:bg-white'

  return (
    <div className="min-h-screen bg-white lg:flex lg:items-center lg:justify-center lg:p-8">
      <div className="mx-auto w-full lg:grid lg:min-h-[640px] lg:max-w-[1080px] lg:grid-cols-2 lg:overflow-hidden lg:rounded-3xl lg:bg-white lg:shadow-[0_24px_70px_-20px_rgba(95,49,23,0.35)]">
        <OrnamentPanel />

        <div className="flex min-h-screen flex-col px-6 pb-8 pt-8 lg:min-h-0 sm:mx-auto sm:max-w-md sm:px-0 sm:pt-12 lg:max-w-none lg:px-14 lg:py-12 xl:px-16">
          {/* logo */}
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-md shadow-brand-600/25">
              <ChefHat className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <div className="leading-tight">
              <p className="text-lg font-bold">Kue Bu Fili</p>
              <p className="text-sm text-neutral-500">Home Bakery</p>
            </div>
          </div>

          <div className="mt-14 flex-1 sm:mt-16 lg:mt-6 lg:flex lg:flex-col lg:justify-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">Admin Panel</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Selamat Datang!</h1>
            <p className="mt-2 text-base text-neutral-500">
              Silakan masuk menggunakan akun admin untuk melanjutkan.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
              <div>
                <label htmlFor="username" className="mb-1.5 block text-base font-medium">
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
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
                <label htmlFor="password" className="mb-1.5 block text-base font-medium">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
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
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:text-brand-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-600/25 transition-colors hover:bg-brand-700 disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                {submitting ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
          </div>

          <p className="mt-10 text-center text-sm text-neutral-400 lg:mt-8">
            Halaman ini hanya dapat diakses oleh admin Kue Bu Fili.
          </p>
        </div>
      </div>
    </div>
  )
}

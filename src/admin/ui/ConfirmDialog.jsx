import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

// Popup konfirmasi sederhana. tone: 'danger' (merah) atau 'success' (hijau) untuk tombol utama.
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Batal',
  tone = 'success',
  loading = false,
  onConfirm,
  onCancel,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, loading, onCancel])

  if (!open) return null

  const confirmClass =
    tone === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={loading ? undefined : onCancel} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative w-full max-w-[20rem] rounded-2xl bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.18)] sm:max-w-sm sm:p-7"
      >
        <h2 id="confirm-title" className="mb-1.5 text-lg font-semibold sm:mb-2 sm:text-xl">
          {title}
        </h2>
        <p className={`${children ? 'mb-3' : 'mb-5 sm:mb-6'} text-[0.9375rem] leading-snug text-neutral-600 sm:text-base`}>{message}</p>
        {children && <div className="mb-4 sm:mb-5">{children}</div>}
        <div className="flex gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-xl bg-neutral-100 px-3 py-2.5 text-[0.9375rem] font-semibold text-neutral-700 hover:bg-neutral-200 disabled:opacity-50 sm:px-4 sm:py-3 sm:text-base"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[0.9375rem] font-semibold text-white sm:px-4 sm:py-3 sm:text-base disabled:opacity-60 ${confirmClass}`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

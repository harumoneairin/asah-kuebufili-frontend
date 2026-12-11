import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';

// toast = { type: 'success' | 'error', message } atau null
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(onClose, toast.type === 'error' ? 6000 : 3500)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null
  const isError = toast.type === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`fixed bottom-6 right-6 z-50 flex max-w-sm items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ${
        isError ? 'bg-red-600 text-white' : 'bg-neutral-900 text-white'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Tutup" className="opacity-70 hover:opacity-100">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

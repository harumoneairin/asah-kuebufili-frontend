const baseClass =
  'w-full rounded-xl border bg-white outline-none transition-colors placeholder:text-neutral-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 disabled:bg-neutral-50'
const inputClass = `${baseClass} px-4 py-3 text-base sm:py-3.5`
const compactClass = `${baseClass} px-3 py-2.5 text-[1rem]`

// Label + kontrol (input/textarea) + pesan error opsional
export function Field({ label, htmlFor, error, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-base font-medium sm:text-[1.0625rem]">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p className="mt-1.5 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextInput({ invalid, compact = false, className = '', ...props }) {
  return (
    <input
      className={`${compact ? compactClass : inputClass} ${invalid ? 'border-red-400' : 'border-neutral-200'} ${className}`}
      {...props}
    />
  )
}

export function TextArea({ invalid, className = '', ...props }) {
  return (
    <textarea
      className={`${inputClass} resize-y ${invalid ? 'border-red-400' : 'border-neutral-200'} ${className}`}
      {...props}
    />
  )
}

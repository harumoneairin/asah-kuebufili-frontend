export default function ToggleSwitch({ checked, onChange, id, label, compact = false }) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex ${compact ? 'h-5 w-9 sm:h-7 sm:w-12' : 'h-7 w-12'} shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
        checked ? 'bg-green-500' : 'bg-neutral-300'
      }`}
    >
      <span
        className={`inline-block ${compact ? 'h-3.5 w-3.5 sm:h-5 sm:w-5' : 'h-5 w-5'} rounded-full bg-white shadow transition-transform ${
          checked ? (compact ? 'translate-x-[1.125rem] sm:translate-x-6' : 'translate-x-6') : 'translate-x-1'
        }`}
      />
    </button>
  )
}

export default function Card({ title, children, className = '' }) {
  return (
    <section
      className={`rounded-2xl bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.05)] sm:p-6 ${className}`}
    >
      {title && <h2 className="mb-3 text-xl font-semibold sm:mb-4">{title}</h2>}
      {children}
    </section>
  )
}

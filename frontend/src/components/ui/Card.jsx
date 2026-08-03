function Card({ children, className = '', padding = true }) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface-elevated shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)] ${
        padding ? 'p-6' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export default Card

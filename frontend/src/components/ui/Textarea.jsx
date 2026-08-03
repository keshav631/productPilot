function Textarea({ id, label, className = '', rows = 4, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        className={`w-full resize-y rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle transition-colors duration-200 hover:border-border-strong focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 ${className}`}
        {...props}
      />
    </div>
  )
}

export default Textarea

import { useState } from 'react'
import Button from '../ui/Button'
import Card from '../ui/Card'
import SectionHeader from './SectionHeader'

function ReportCard({
  icon,
  title,
  subtitle,
  copyText,
  defaultOpen = true,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [copied, setCopied] = useState(false)

  async function handleCopy(event) {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(copyText || '')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Card className="overflow-hidden transition-shadow duration-200 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="min-w-0 flex-1 text-left"
          aria-expanded={open}
        >
          <SectionHeader icon={icon} title={title} subtitle={subtitle} />
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="px-2"
            aria-label={`Copy ${title}`}
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setOpen((prev) => !prev)}
            className="px-2"
            aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
          >
            <span
              className={`inline-block transition-transform duration-300 ${
                open ? 'rotate-180' : 'rotate-0'
              }`}
            >
              ⌄
            </span>
          </Button>
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="pt-4">{children}</div>
        </div>
      </div>
    </Card>
  )
}

export default ReportCard
